import { useMfaEnrollment } from "@privy-io/react-auth";
import Section from "../reusables/section";
import { showErrorToast } from "../ui/custom-toast";

const MFA = () => {
  const { showMfaEnrollmentModal } = useMfaEnrollment();

  const handleEnrollMFA = async () => {
    try {
      showMfaEnrollmentModal();
    } catch (error) {
      const message = error?.toString?.() ?? "Failed to open MFA enrollment";
      showErrorToast(message);
    }
  };

  const availableActions = [
    {
      name: "Enroll in MFA",
      function: handleEnrollMFA,
    },
  ];

  return (
    <Section
      name="MFA enrollment"
      description={
        "Enroll in MFA to protect access to your Moneyy Wallet account and sensitive wallet actions."
      }
      filepath="src/components/sections/mfa"
      actions={availableActions}
    />
  );
};

export default MFA;
