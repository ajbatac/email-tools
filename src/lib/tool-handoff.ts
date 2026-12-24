export const EMAIL_VALIDATOR_BATCH_KEY = "email_validator_batch";
export const MAX_BATCH_SIZE = 150;

// Created once per browser tab. Never serialize the payload into URLs or storage.
export function createHandoff<T>() {
  let pending: T | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  function take() {
    const value = pending;
    pending = undefined;
    clearTimeout(timer);
    return value;
  }
  return {
    put(value: T) {
      take();
      pending = value;
      timer = setTimeout(take, 60_000);
    },
    take,
  };
}

export const permutations = createHandoff<string[]>();
export const cleanedList = createHandoff<string[]>();
export const spamHeaders = createHandoff<string>();
