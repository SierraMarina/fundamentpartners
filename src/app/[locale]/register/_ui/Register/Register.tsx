import RegisterClient from "./RegisterClient";

type LegalLink = { text: string; url: string };

type RegisterProps = {
  legalLinks: LegalLink[];
};

const Register: React.FC<RegisterProps> = ({ legalLinks }) => {
  return <RegisterClient legalLinks={legalLinks} />;
};

export default Register;
