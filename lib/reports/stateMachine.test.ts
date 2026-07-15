import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  InvalidTransitionError,
  canTransition,
  transitionReportStatus,
} from "./stateMachine";

describe("transitionReportStatus", () => {
  it("allows OPEN → ASSIGNED → IN_PROGRESS → RESOLVED", () => {
    assert.equal(transitionReportStatus("OPEN", "ASSIGNED"), "ASSIGNED");
    assert.equal(transitionReportStatus("ASSIGNED", "IN_PROGRESS"), "IN_PROGRESS");
    assert.equal(transitionReportStatus("IN_PROGRESS", "RESOLVED"), "RESOLVED");
  });

  it("allows OPEN → REJECTED", () => {
    assert.equal(transitionReportStatus("OPEN", "REJECTED"), "REJECTED");
  });

  it("allows RESOLVED → REOPENED and RESOLVED/REJECTED → ARCHIVED", () => {
    assert.equal(transitionReportStatus("RESOLVED", "REOPENED"), "REOPENED");
    assert.equal(transitionReportStatus("RESOLVED", "ARCHIVED"), "ARCHIVED");
    assert.equal(transitionReportStatus("REJECTED", "ARCHIVED"), "ARCHIVED");
  });

  it("allows ARCHIVED → REOPENED", () => {
    assert.equal(transitionReportStatus("ARCHIVED", "REOPENED"), "REOPENED");
  });

  it("rejects invalid transitions with typed error", () => {
    assert.equal(canTransition("OPEN", "RESOLVED"), false);
    assert.throws(
      () => transitionReportStatus("OPEN", "RESOLVED"),
      (err: unknown) => {
        assert.ok(err instanceof InvalidTransitionError);
        assert.equal(err.from, "OPEN");
        assert.equal(err.to, "RESOLVED");
        assert.equal(err.code, "INVALID_TRANSITION");
        return true;
      },
    );
    assert.throws(() => transitionReportStatus("ARCHIVED", "OPEN"));
    assert.throws(() => transitionReportStatus("IN_PROGRESS", "OPEN"));
  });
});
