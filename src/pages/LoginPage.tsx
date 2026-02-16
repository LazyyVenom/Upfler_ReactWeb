import InputComponents from "../components/InputComponents";
import AuthPageGen from "../components/AuthSection";

function LoginInputFields() {
  return (
    <div className="flex flex-col gap-5">
      <InputComponents label="Username or Email" input_id="user_id" />
      <InputComponents label="Password" input_id="password" is_password />
    </div>
  );
}

function LoginPage() {
  return <AuthPageGen isLogin Inputs={<LoginInputFields />} />;
}

export default LoginPage;
