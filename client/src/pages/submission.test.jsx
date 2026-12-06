import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import PromptCard from "../components/PromptCard";
import Auth from "./Auth";
import Home from "./Home";
import Members from "./Members";
import { api } from "../services/api";

const authState = vi.hoisted(() => ({
  user: null,
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("../services/api", () => ({
  api: {
    categories: vi.fn(),
    prompts: vi.fn(),
    members: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
  },
}));

vi.mock("../context/AuthContext", () => ({
  useAuth: () => authState,
}));

function renderInRouter(element, initialEntries = ["/"]) {
  return render(<MemoryRouter initialEntries={initialEntries}>{element}</MemoryRouter>);
}

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="current-location">{location.pathname}</output>;
}

describe("PromptVault interface", () => {
  beforeEach(() => {
    authState.user = null;
    authState.signIn.mockReset();
    authState.signOut.mockReset();
    api.categories.mockReset().mockResolvedValue({ categories: [] });
    api.prompts.mockReset().mockResolvedValue({ prompts: [] });
    api.members.mockReset().mockResolvedValue({
      users: [
        { id: "member-one", name: "Alex Green", createdAt: "2026-01-01", promptCount: 2 },
        { id: "member-two", name: "Sam Blue", createdAt: "2026-01-02", promptCount: 1 },
      ],
    });
    api.login.mockReset();
    api.register.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("shows the PromptVault logo link on Explore", () => {
    renderInRouter(<Home />);
    const homeLink = screen.getByRole("link", { name: "PromptVault home" });
    const logo = homeLink.querySelector("img.hero-logo");
    expect(logo).toBeTruthy();
    expect(logo.getAttribute("src")).toContain("promptvault-logo-hero");
  });

  it("shows visitor navigation without member-only links", () => {
    renderInRouter(<Navbar />);
    expect(screen.getByRole("link", { name: "Explore" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Sign In" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Sign up" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Users" })).toBeNull();
  });

  it("shows member navigation and signs out", () => {
    authState.user = { name: "Alex Green", role: "member" };
    renderInRouter(<Navbar />);
    expect(screen.getByRole("link", { name: "Users" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Create prompt" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "My profile" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(authState.signOut).toHaveBeenCalledOnce();
  });

  it("shows Categories for administrators", () => {
    authState.user = { name: "Admin", role: "admin" };
    renderInRouter(<Navbar />);
    expect(screen.getByRole("link", { name: "Categories" })).toBeTruthy();
  });

  it("renders PromptCard content and destination", () => {
    const prompt = {
      _id: "prompt-1",
      title: "Write a clear project brief",
      description: "Turn a rough idea into a useful brief.",
      category: "Writing",
      author: { name: "Alex Green" },
      createdAt: "2026-01-02T00:00:00.000Z",
    };
    renderInRouter(<PromptCard prompt={prompt} />);
    const link = screen.getByRole("link", { name: /Write a clear project brief/ });
    expect(link.getAttribute("href")).toBe("/prompts/prompt-1");
    expect(screen.getByText("Writing")).toBeTruthy();
    expect(screen.getByText("By Alex Green")).toBeTruthy();
  });

  it("submits Sign In, stores the session, and returns home", async () => {
    const session = { token: "test-token", user: { name: "Alex Green" } };
    api.login.mockResolvedValue(session);
    renderInRouter(
      <>
        <Auth mode="login" />
        <LocationProbe />
      </>,
      ["/login"],
    );
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "alex@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "password123" } });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    await waitFor(() => expect(authState.signIn).toHaveBeenCalledWith(session));
    expect(api.login).toHaveBeenCalledWith({ email: "alex@example.com", password: "password123" });
    expect(screen.getByTestId("current-location").textContent).toBe("/");
  });

  it("shows a Sign In API error", async () => {
    api.login.mockRejectedValue(new Error("Invalid email or password."));
    renderInRouter(<Auth mode="login" />, ["/login"]);
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "alex@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrong-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Invalid email or password.");
  });

  it("shows singular and plural prompt counts for members", async () => {
    renderInRouter(<Members />);
    expect(await screen.findByText("2 prompts")).toBeTruthy();
    expect(screen.getByText("1 prompt")).toBeTruthy();
  });
});
