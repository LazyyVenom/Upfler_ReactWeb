import type { ReactElement } from "react";
import { FaGoogle } from "react-icons/fa";
import { getApiUrl, endpoints } from "../services/api";

type InputFieldsSetType = {
  Inputs: ReactElement;
  isLogin?: boolean;
};

import { useCallback } from "react";

function AuthPageGen({ Inputs, isLogin }: InputFieldsSetType) {
  const handleGoogleAuth = useCallback(() => {
    window.open(getApiUrl(endpoints.google_auth), "_self");
  }, []);

  return (
    <div className="px-10 py-20 lg:py-40 md:py-20 md:px-50 lg:px-80">
      <div className="bg-white flex flex-col lg:p-23 md:p-10 p-7 lg:text-3xl text-2xl gap-3 rounded-xl">
        <div className="flex flex-col py-5 gap-2">
          <h1 className="text-4xl lg:text-5xl font-bold">
            {isLogin ? "Welcome Back" : "Hey There"}
          </h1>
          <p>
            {isLogin
              ? "Ready To Continue Your Progress!"
              : "Ready To Start Your Progress!"}
          </p>
        </div>
        <div className="flex flex-col mt-4 gap-10 min-w-full">
          <button
            type="button"
            onClick={handleGoogleAuth}
            className="border-2 border-dashed border-zinc-500 py-3 px-10 flex flex-row lg:gap-5 gap-3 items-center justify-center text-lg sm:text-xl md:text-2xl rounded-lg bg-white hover:bg-zinc-100 transition"
          >
            <FaGoogle className="text-zinc-600" />
            <h2>{isLogin ? "Sign In With Google" : "Sign Up With Google"}</h2>
          </button>
          <div className="flex flex-row items-center gap-2">
            <hr className="grow border-zinc-300" />
            <span className="px-5 text-zinc-500 text-2xl">OR</span>
            <hr className="grow border-zinc-300" />
          </div>
          {Inputs}
          <button className="bg-zinc-800 text-white py-3 rounded-lg">
            {isLogin ? "Login" : "Sign Up"}
          </button>
          <div className="flex flex-row items-center text-lg sm:text-xl md:text-2xl justify-center lg:gap-3 gap-1">
            <p>
              {isLogin ? "Don't Have An Account?" : "Already Have An Account?"}
              <a
                className="underline text-blue-500 ml-3"
                href={isLogin ? "/signup" : "/login"}
              >
                {isLogin ? "SignUp" : "LogIn"}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthPageGen;
