import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import App from "./App";

describe("Todo App", () => {
  it("renders todo app title", () => {
    render(<App />);
    expect(screen.getByText("TODO APP")).toBeInTheDocument();
  });

  it("renders input field and add button", () => {
    render(<App />);
    expect(screen.getByRole("textbox")).toBeInTheDocument();
    expect(screen.getByText("추가")).toBeInTheDocument();
  });

  it("renders undo and redo buttons", () => {
    render(<App />);
    expect(screen.getByText("Undo")).toBeInTheDocument();
    expect(screen.getByText("Redo")).toBeInTheDocument();
  });

  it("initially disables undo and redo buttons", () => {
    render(<App />);
    expect(screen.getByText("Undo")).toBeDisabled();
    expect(screen.getByText("Redo")).toBeDisabled();
  });

  describe("Todo Operations", () => {
    it("adds a new todo", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");
      const addButton = screen.getByText("추가");

      await user.type(input, "Test todo");
      await user.click(addButton);

      expect(screen.getByText("Test todo")).toBeInTheDocument();
      expect(input).toHaveValue("");
    });

    it("add button is disabled when input is empty", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");
      const addButton = screen.getByText("추가");
      
      // Initially empty input should disable button
      expect(addButton).toBeDisabled();
      
      // Type something to enable button
      await user.type(input, "Test todo");
      expect(addButton).not.toBeDisabled();
      
      // Clear input to disable button again
      await user.clear(input);
      expect(addButton).toBeDisabled();
    });

    it("does not add empty todo", async () => {
      const user = userEvent.setup();
      render(<App />);

      const addButton = screen.getByText("추가");
      await user.click(addButton);

      expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    });

    it("toggles todo completion", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");
      const addButton = screen.getByText("추가");

      await user.type(input, "Test todo");
      await user.click(addButton);

      const checkbox = screen.getByRole("checkbox");
      expect(checkbox).not.toBeChecked();

      await user.click(checkbox);
      expect(checkbox).toBeChecked();
    });

    it("removes a todo", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");
      const addButton = screen.getByText("추가");

      await user.type(input, "Test todo");
      await user.click(addButton);

      expect(screen.getByText("Test todo")).toBeInTheDocument();

      const deleteButton = screen.getByText("삭제");
      await user.click(deleteButton);

      expect(screen.queryByText("Test todo")).not.toBeInTheDocument();
    });
  });

  describe("Undo/Redo Functionality", () => {
    it("enables undo button after adding a todo", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");
      const addButton = screen.getByText("추가");
      const undoButton = screen.getByText("Undo");

      expect(undoButton).toBeDisabled();

      await user.type(input, "Test todo");
      await user.click(addButton);

      expect(undoButton).not.toBeDisabled();
    });

    it("undoes adding a todo", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");
      const addButton = screen.getByText("추가");
      const undoButton = screen.getByText("Undo");

      await user.type(input, "Test todo");
      await user.click(addButton);

      expect(screen.getByText("Test todo")).toBeInTheDocument();

      await user.click(undoButton);

      expect(screen.queryByText("Test todo")).not.toBeInTheDocument();
      expect(undoButton).toBeDisabled();
    });

    it("enables redo button after undo", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");
      const addButton = screen.getByText("추가");
      const undoButton = screen.getByText("Undo");
      const redoButton = screen.getByText("Redo");

      await user.type(input, "Test todo");
      await user.click(addButton);
      await user.click(undoButton);

      expect(redoButton).not.toBeDisabled();
    });

    it("redoes adding a todo", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");
      const addButton = screen.getByText("추가");
      const undoButton = screen.getByText("Undo");
      const redoButton = screen.getByText("Redo");

      await user.type(input, "Test todo");
      await user.click(addButton);
      await user.click(undoButton);
      await user.click(redoButton);

      expect(screen.getByText("Test todo")).toBeInTheDocument();
      expect(redoButton).toBeDisabled();
    });

    it("undoes todo completion toggle", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");
      const addButton = screen.getByText("추가");
      const undoButton = screen.getByText("Undo");

      await user.type(input, "Test todo");
      await user.click(addButton);

      const checkbox = screen.getByRole("checkbox");
      await user.click(checkbox);
      expect(checkbox).toBeChecked();

      await user.click(undoButton);
      expect(checkbox).not.toBeChecked();
    });

    it("undoes todo removal", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");
      const addButton = screen.getByText("추가");
      const undoButton = screen.getByText("Undo");

      await user.type(input, "Test todo");
      await user.click(addButton);

      const deleteButton = screen.getByText("삭제");
      await user.click(deleteButton);

      expect(screen.queryByText("Test todo")).not.toBeInTheDocument();

      await user.click(undoButton);
      expect(screen.getByText("Test todo")).toBeInTheDocument();
    });

    it("clears redo history when new action is performed after undo", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");
      const addButton = screen.getByText("추가");
      const undoButton = screen.getByText("Undo");
      const redoButton = screen.getByText("Redo");

      // Add first todo
      await user.type(input, "First todo");
      await user.click(addButton);

      // Add second todo
      await user.type(input, "Second todo");
      await user.click(addButton);

      // Undo once
      await user.click(undoButton);
      expect(redoButton).not.toBeDisabled();

      // Add a new todo (should clear redo history)
      await user.type(input, "Third todo");
      await user.click(addButton);

      expect(redoButton).toBeDisabled();
      expect(screen.getByText("First todo")).toBeInTheDocument();
      expect(screen.getByText("Third todo")).toBeInTheDocument();
      expect(screen.queryByText("Second todo")).not.toBeInTheDocument();
    });
  });

  describe("Form Submission", () => {
    it("adds todo on form submit", async () => {
      const user = userEvent.setup();
      render(<App />);

      const input = screen.getByRole("textbox");

      await user.type(input, "Test todo");
      fireEvent.submit(input.closest("form")!);

      expect(screen.getByText("Test todo")).toBeInTheDocument();
      expect(input).toHaveValue("");
    });
  });
});
