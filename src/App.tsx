import { useEffect, useState } from "react";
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

  const addTodo = () => {
    const id = v4();
    const newTodo: Todo = { id, text: inputText, isCompleted: false };
    setTodos((prev) => [...prev, newTodo]);
    setInputText("");
  };

  const removeTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const toggleTodo = (id: string) => {
    const newTodos = todos.map((todo) =>
      todo.id === id ? { ...todo, isCompleted: !todo.isCompleted } : todo,
    );
    setTodos(newTodos);
  };

  useEffect(() => {
    console.log(todos);
  }, [todos]);

  return (
    <div className="mx-auto mt-4 flex max-w-[500px] flex-col gap-4">
      <h1 className="text-center text-2xl font-bold">TODO APP</h1>
      <div className="flex justify-center gap-4">
        <Button>Undo</Button>
        <Button>Redo</Button>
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
        <Button>추가</Button>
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
