import { useCreateWallet as useCreateEvmWallet } from "@privy-io/react-auth";
import Section from "../reusables/section";
import { showSuccessToast, showErrorToast } from "../ui/custom-toast";

const CreateAWallet = () => {
  const { createWallet: createWalletEvm } = useCreateEvmWallet({
    onSuccess: ({ wallet }) => {
      showSuccessToast("Payy wallet created successfully.");
      console.log("Created wallet ", wallet);
    },
    onError: (error) => {
      console.log(error);
      showErrorToast("Payy wallet creation failed.");
    },
  });

  const createWalletEvmHandler = async () => {
    await createWalletEvm({
      createAdditional: true,
    });
  };

  const availableActions = [
    {
      name: "Create Payy wallet",
      function: createWalletEvmHandler,
    },
  ];

  return (
    <Section
      name="Create a wallet"
      description={
        "Create a new embedded Payy wallet for the current user."
      }
      filepath="src/components/sections/create-a-wallet"
      actions={availableActions}
    />
  );
};

export default CreateAWallet;
