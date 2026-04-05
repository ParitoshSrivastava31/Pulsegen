import test from "node:test";
import assert from "node:assert/strict";
import { buildAccessibleVideoFilter, canManageVideo, canViewVideo } from "./videoAccess.js";

const ids = {
  editor: "507f191e810c19729de860aa",
  viewer: "507f191e810c19729de860ab",
  admin: "507f191e810c19729de860ac",
  other: "507f191e810c19729de860ad"
};

test("admin can manage any organization video", () => {
  assert.equal(
    canManageVideo({ _id: ids.admin, role: "admin" }, { uploadedBy: ids.other }),
    true
  );
});

test("viewer can access assigned video", () => {
  assert.equal(
    canViewVideo(
      { _id: ids.viewer, role: "viewer" },
      { uploadedBy: ids.editor, assignedUsers: [ids.viewer], visibility: "private" }
    ),
    true
  );
});

test("viewer cannot access unassigned organization video", () => {
  assert.equal(
    canViewVideo(
      { _id: ids.viewer, role: "viewer" },
      { uploadedBy: ids.editor, assignedUsers: [], visibility: "organization" }
    ),
    false
  );
});

test("editor filters include organization-wide shared videos", () => {
  const filter = buildAccessibleVideoFilter({ _id: ids.editor, role: "editor", organizationId: "ORG" });
  assert.equal(filter.organizationId, "ORG");
  assert.equal(filter.$or.length, 3);
});
