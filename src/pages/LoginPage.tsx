import { FaGoogle } from "react-icons/fa";

type InputComponentsType = {
  label: string;
  input_id: string;
  is_password?: boolean;
};

type InputFieldsSetType = {
  isLogin?: boolean;
};

function InputComponents({
  label,
  input_id,
  is_password = false,
}: InputComponentsType) {
  return (
    <div className="flex flex-col gap-3">
      <label className="text-2xl text-zinc-600" htmlFor="password">
        {label}:{" "}
      </label>
      <input
        placeholder={"Enter Your " + label}
        id={input_id}
        className="px-3 py-3 border-zinc-500 border text-xl rounded-lg"
        type={is_password ? "password" : "text"}
      />
    </div>
  );
}

function LoginInputFields() {
  return (
    <>
      <InputComponents label="Username or Email" input_id="user_id" />
      <InputComponents label="Password" input_id="password" is_password />
    </>
  );
}

function AuthPageGen({ isLogin }: InputFieldsSetType) {
  return (
    <div className="flex flex-col mt-4 gap-10 min-w-full">
      <LoginInputFields />
      <button className="bg-zinc-800 text-white py-3 rounded-lg">
        {isLogin ? "Login" : "Sign Up"}
      </button>
      <a href="anubhavchoubey.com">
        <div className="border-2 border-dashed border-zinc-500 py-3 px-10 flex flex-row lg:gap-5 gap-3 items-center justify-center text-lg sm:text-xl md:text-2xl rounded-lg">
          <FaGoogle className="text-zinc-600" />
          <h2>{isLogin ? "Sign In With Google" : "Sign Up With Google"}</h2>
        </div>
      </a>
      <div className="flex flex-row items-center text-lg sm:text-xl md:text-2xl justify-center lg:gap-3 gap-1">
        <p>
          {isLogin ? "Don't Have An Account?" : "Already Have An Account?"}
          <a
            className="underline text-blue-500 pl-3"
            href={isLogin ? "/signup" : "/login"}
          >
            {isLogin ? "SignUp" : "LogIn"}
          </a>
        </p>
      </div>
    </div>
  );
}

function LoginPage() {
  return (
    <div className="px-10 py-20 lg:py-40 md:py-20 md:px-50 lg:px-80">
      <div className="bg-white flex flex-col lg:p-23 md:p-10 p-7 lg:text-3xl text-2xl gap-3 rounded-xl">
        <div className="py-5">
          <h1 className="text-4xl lg:text-5xl font-bold">Welcome Back</h1>
          <p>Ready To Continue Building Yourself!</p>
        </div>
        <hr />
        <AuthPageGen isLogin />
      </div>
    </div>
  );
}

export default LoginPage;
