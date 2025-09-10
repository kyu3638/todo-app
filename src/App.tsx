import { useState } from "react";
import { v4 } from "uuid";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";

type Todo = {
  id: string;
  text: string;
  isCompleted: boolean;
};

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputText, setInputText] = useState("");
  const [history, setHistory] = useState<Todo[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const saveToHistory = (newTodos: Todo[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newTodos);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setTodos(newTodos);
  };

  const addTodo = () => {
    if (!inputText.trim()) return;
    const id = v4();
    const newTodo: Todo = { id, text: inputText, isCompleted: false };
    const newTodos = [...todos, newTodo];
    saveToHistory(newTodos);
    setInputText("");
  };

  const removeTodo = (id: string) => {
    const newTodos = todos.filter((todo) => todo.id !== id);
    saveToHistory(newTodos);
  };

  const toggleTodo = (id: string) => {
    const newTodos = todos.map((todo) =>
      todo.id === id ? { ...todo, isCompleted: !todo.isCompleted } : todo,
    );
    saveToHistory(newTodos);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setTodos(history[newIndex]);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setTodos(history[newIndex]);
    }
  };

  return (
    <div className="mx-auto mt-4 flex max-w-[500px] flex-col gap-4 rounded-lg border border-gray-300 p-4">
      <h1 className="text-center text-2xl font-bold">TODO APP</h1>
      <div className="flex justify-center gap-4">
        <Button onClick={undo} disabled={historyIndex === 0}>
          Undo
        </Button>
        <Button onClick={redo} disabled={historyIndex === history.length - 1}>
          Redo
        </Button>
      </div>
      <form
        className="flex gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          addTodo();
        }}
      >
        <Input
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
        />
        <Button disabled={!inputText.trim()}>추가</Button>
      </form>
      <div>
        {todos.map((todo) => {
          return (
            <TodoItem
              key={todo.id}
              todo={todo}
              remove={removeTodo}
              toggle={toggleTodo}
            />
          );
        })}
      </div>
    </div>
  );
}

export default App;

type TodoItemProps = {
  todo: Todo;
  remove: (id: string) => void;
  toggle: (id: string) => void;
};

const TodoItem = ({ todo, remove, toggle }: TodoItemProps) => {
  return (
    <div className="my-4 flex items-center gap-4">
      <input
        type="checkbox"
        checked={todo.isCompleted}
        onChange={() => toggle(todo.id)}
      />
      <div className="flex-1 truncate">{todo.text}</div>
      <Button variant="outline" onClick={() => remove(todo.id)}>
        삭제
      </Button>
    </div>
  );
};
