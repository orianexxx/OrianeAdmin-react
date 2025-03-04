export interface PutApiMethods {
  updateProtectedContentStatusById: (
    id: string,
    status: string
  ) => Promise<void>;
  updateWatchedContentStatusById: (id: string, status: string) => Promise<void>;
}
