import InputComponents from "../components/InputComponents";
import AuthPageGen from "../components/AuthSection";
import { useAuthStore } from "../store/authStore";
import { useState } from "react";

function SignupInputFields() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const register = useAuthStore((state) => state.register);

  function performRegister() {
    register({
      first_name: firstName,
      last_name: lastName,
      username: username,
      email,
      password,
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-row gap-5 min-w-full">
        <InputComponents
          label="First Name"
          input_id="first_name"
          value={firstName}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setFirstName(e.target.value)
          }
        />
        <InputComponents
          label="Last Name"
          input_id="last_name"
          value={lastName}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setLastName(e.target.value)
          }
        />
      </div>
      <InputComponents
        label="Username"
        input_id="username"
        value={username}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setUsername(e.target.value)
        }
        custom_placeholder="Choose a cool username"
      />
      <InputComponents
        label="Email ID"
        input_id="email"
        value={email}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setEmail(e.target.value)
        }
      />
      <InputComponents
        label="Password"
        input_id="password"
        is_password
        custom_placeholder="Create a Password"
        value={password}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setPassword(e.target.value)
        }
      />
      <InputComponents
        label="Confirm Password"
        input_id="confirm_password"
        is_password
        custom_placeholder="Confirm Created Password"
        value={confirmPassword}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setConfirmPassword(e.target.value)
        }
      />
      <button
        className="bg-zinc-800 text-white py-3 rounded-lg hover:cursor-pointer"
        onClick={performRegister}
      >
        Sign Up
      </button>
    </div>
  );
}

function SignupPage() {
  return <AuthPageGen Inputs={<SignupInputFields />} />;
}

export default SignupPage;
