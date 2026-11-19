export type Result<T, E = Error> =
    | { success: true; data: T }
    | { success: false; error: E };

export const Ok = <T>(data: T): Result<T, never> => ({ success: true, data });
export const Err = <E>(error: E): Result<never, E> => ({ success: false, error });

export async function attempt<T>(operation: () => Promise<T>): Promise<Result<T, unknown>> {
    try {
        return Ok(await operation());
    } catch (error) {
        return Err(error);
    }
}
