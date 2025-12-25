import InputComponents from "../components/AuthComponents";
import AuthPageGen from "../components/AuthSection";

function SignupInputFields() {
  return (
    <div className="flex flex-col gap-5">
      <InputComponents label="Username or Email" input_id="user_id" />
      <InputComponents label="Password" input_id="password" is_password />
    </div>
  );
}

function SignupPage() {
  return <AuthPageGen isLogin Inputs={<SignupInputFields />} />;
}

export default SignupPage;
