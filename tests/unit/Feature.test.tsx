import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { createMockRoom, linkMockRooms } from "@baditaflorin/mesh-common/testing";
import { Feature } from "../../src/Feature";
import { config } from "../../src/config";

describe("Feature (component)", () => {
  it("renders the app name when connected", () => {
    const room = createMockRoom();
    render(<Feature room={room} config={config} />);
    expect(screen.getByRole("heading", { name: config.appName })).toBeInTheDocument();
    expect(screen.getByText("0 shared cards")).toBeInTheDocument();
  });

  it("shows a connecting state when room is null", () => {
    render(<Feature room={null} config={config} />);
    expect(screen.getByRole("button", { name: "Add card" })).toBeDisabled();
  });

  it("adds and flips a shared card", () => {
    render(<Feature room={createMockRoom()} config={config} />);
    fireEvent.change(screen.getByLabelText("New card"), { target: { value: "Try a new format" } });
    fireEvent.click(screen.getByRole("button", { name: "Add card" }));
    expect(screen.getByText("Hidden until flipped")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Flip card" }));
    expect(screen.getByText("Try a new format")).toBeInTheDocument();
  });

  it("sorts a flipped card into a group that the other phone sees too", () => {
    const [a, b] = [createMockRoom({ peerCount: 1 }), createMockRoom({ peerCount: 1 })];
    linkMockRooms(a, b);
    const mine = within(render(<Feature room={a} config={config} />).container);
    const theirs = within(render(<Feature room={b} config={config} />).container);
    const type = (label: string, value: string, button: string) => {
      fireEvent.change(mine.getByLabelText(label), { target: { value } });
      fireEvent.click(mine.getByRole("button", { name: button }));
    };
    type("New card", "A kite", "Add card");
    fireEvent.click(mine.getByRole("button", { name: "Flip card" }));
    type("New group", "This week", "Add group");
    expect(theirs.getByText("Not sorted (1)")).toBeInTheDocument();
    fireEvent.change(theirs.getByLabelText("Group of card 1"), { target: { value: "This week" } });
    expect(mine.getByRole("heading", { name: "This week (1)" })).toBeInTheDocument();
    expect(mine.queryByText(/Not sorted \(/)).toBeNull();
    expect(mine.getByText("Connected · 2 phones in the room")).toBeInTheDocument();
  });
});
