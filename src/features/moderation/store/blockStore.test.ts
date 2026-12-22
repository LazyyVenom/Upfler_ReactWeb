import { beforeEach, describe, expect, it, vi } from "vitest";
import { useBlockStore } from "@/features/moderation/store/blockStore";
import { blockUserApi, unblockUserApi } from "@/features/moderation/services/moderationApi";
import { useNotificationsStore } from "@/features/notifications/store/notificationsStore";
import { useSocialFeedStore } from "@/features/social/store/socialFeedStore";

vi.mock("@/features/moderation/services/moderationApi", () => ({
  blockUserApi: vi.fn(async () => undefined),
  unblockUserApi: vi.fn(async () => undefined),
}));

const removeAuthor = vi.fn();
const removeActor = vi.fn();
const fetchFeed = vi.fn(async () => undefined);

beforeEach(() => {
  vi.clearAllMocks();
  useBlockStore.setState({ version: 0 });
  useSocialFeedStore.setState({ removeAuthor, fetchFeed, posts: [], loading: false });
  useNotificationsStore.setState({ removeActor });
});

describe("blockStore", () => {
  it("blocks a user and clears them from the feed and notifications", async () => {
    await useBlockStore.getState().block("maya");
    useBlockStore.getState().purge("maya");
    expect(blockUserApi).toHaveBeenCalledWith("maya");
    expect(removeAuthor).toHaveBeenCalledWith("maya");
    expect(removeActor).toHaveBeenCalledWith("maya");
    expect(useBlockStore.getState().version).toBe(1);
  });

  it("refreshes a loaded feed after unblocking", async () => {
    useSocialFeedStore.setState({ loading: true });
    await useBlockStore.getState().unblock("maya");
    expect(unblockUserApi).toHaveBeenCalledWith("maya");
    expect(fetchFeed).toHaveBeenCalledTimes(1);
    expect(useBlockStore.getState().version).toBe(1);
  });
});
