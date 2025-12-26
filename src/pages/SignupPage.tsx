import InputComponents from "../components/AuthComponents";
import AuthPageGen from "../components/AuthSection";

function SignupInputFields() {
  return (
    <div className="flex flex-col gap-5">
      <InputComponents label="Name" input_id="name" />
      <InputComponents label="Email ID" input_id="email" />
      <InputComponents
        label="Password"
        input_id="password"
        is_password
        custom_placeholder="Create a Password"
      />
      <InputComponents
        label="Confirm Password"
        input_id="confirm_password"
        is_password
        custom_placeholder="Confirm Created Password"
      />
    </div>
  );
}

function SignupPage() {
  return <AuthPageGen Inputs={<SignupInputFields />} />;
}

export default SignupPage;
