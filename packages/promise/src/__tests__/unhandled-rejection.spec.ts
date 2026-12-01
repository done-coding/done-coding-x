import { describe, test, expect, afterEach } from "vitest";
import { usePromiseRetry, usePromisePolling, XPromiseRetryError } from "@/x-fn";
import { XPromiseErrorCodeEnum } from "@/utils";

/**
 * 使用者已经接住了返回的 promise 时，库内部不应再漏出未处理的拒绝
 * ---
 * Node 15+ 默认遇到未处理的拒绝会让进程退出，浏览器会触发 unhandledrejection
 */
describe("库内部不漏出未处理的拒绝", () => {
  const unhandledList: unknown[] = [];
  const onUnhandled = (reason: unknown) => {
    unhandledList.push(reason);
  };

  /** 等一个宏任务，让 unhandledRejection 有机会触发 */
  const flushUnhandled = () =>
    new Promise<void>((r) => {
      setTimeout(r, 20);
    });

  const watch = () => {
    unhandledList.length = 0;
    process.on("unhandledRejection", onUnhandled);
  };

  afterEach(() => {
    process.off("unhandledRejection", onUnhandled);
  });

  test("重试最终失败且已被接住", async () => {
    watch();
    const { startRetry } = usePromiseRetry(
      () => Promise.reject(new Error("test error")),
      { maxRetry: 1 },
    );
    const error = await startRetry().catch((e) => e);
    expect(error).toBeInstanceOf(XPromiseRetryError);
    expect(error.code).toBe(XPromiseErrorCodeEnum.RETRY_EXCEED_LIMIT);
    await flushUnhandled();
    expect(unhandledList).toEqual([]);
  });

  test("canRetry 抛错且已被接住", async () => {
    watch();
    const { startRetry } = usePromiseRetry(
      () => Promise.reject(new Error("test error")),
      {
        canRetry: () => {
          throw new Error("canRetry error");
        },
      },
    );
    const error = await startRetry().catch((e) => e);
    expect(error).toBeInstanceOf(XPromiseRetryError);
    expect(error.code).toBe(
      XPromiseErrorCodeEnum.RETRY_CAN_CONDITION_FN_FAILED,
    );
    expect(error.message).toBe("canRetry error");
    await flushUnhandled();
    expect(unhandledList).toEqual([]);
  });

  test("delay 抛错且已被接住", async () => {
    watch();
    const { startRetry } = usePromiseRetry(
      () => Promise.reject(new Error("test error")),
      {
        maxRetry: 2,
        delay: () => {
          throw new Error("delay error");
        },
      },
    );
    const error = await startRetry().catch((e) => e);
    expect(error).toBeInstanceOf(XPromiseRetryError);
    expect(error.code).toBe(XPromiseErrorCodeEnum.RETRY_DELAY_FN_FAILED);
    expect(error.message).toBe("delay error");
    await flushUnhandled();
    expect(unhandledList).toEqual([]);
  });

  test("轮询正常结束", async () => {
    watch();
    const { startPolling } = usePromisePolling(() => Promise.resolve("ok"), {
      maxPollingCount: 2,
      delay: 1,
    });
    await expect(startPolling()).resolves.toBeUndefined();
    await flushUnhandled();
    expect(unhandledList).toEqual([]);
  });
});
