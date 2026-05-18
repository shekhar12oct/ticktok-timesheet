import "@testing-library/jest-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import LoginPage from "@/app/(auth)/login/page";

jest.mock("next/navigation", () => ({ useRouter: jest.fn() }));
jest.mock("next-auth/react", () => ({ signIn: jest.fn() }));

const mockUseRouter = useRouter as jest.Mock;
const mockSignIn = signIn as jest.Mock;

beforeEach(() => {
  mockUseRouter.mockReturnValue({ push: jest.fn() });
});

describe("LoginPage", () => {
  it("renders email and password fields", () => {
    render(<LoginPage />);
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it("shows error message on failed login", async () => {
    mockSignIn.mockResolvedValue({ ok: false });
    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "wrong@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "badpassword" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument();
    });
  });

  it("redirects to dashboard on successful login", async () => {
    const push = jest.fn();
    mockUseRouter.mockReturnValue({ push });
    mockSignIn.mockResolvedValue({ ok: true });

    render(<LoginPage />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "demo@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(push).toHaveBeenCalledWith("/dashboard");
    });
  });
});