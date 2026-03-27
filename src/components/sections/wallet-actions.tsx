import { useState, useMemo, useEffect } from "react";
import {
  useWallets,
  useSendTransaction as useSendTransactionEvm,
  useSignMessage as useSignMessageEvm,
  useSignTransaction as useSignTransactionEvm,
  useSignTypedData,
} from "@privy-io/react-auth";
import Section from "../reusables/section";
import { showSuccessToast, showErrorToast } from "../ui/custom-toast";

type WalletInfo = {
  address: string;
  type: "ethereum";
  name: string;
};

const WalletActions = () => {
  const { signMessage: signMessageEvm } = useSignMessageEvm();
  const { signTransaction: signTransactionEvm } = useSignTransactionEvm();
  const { sendTransaction: sendTransactionEvm } = useSendTransactionEvm();
  const { signTypedData } = useSignTypedData();
  const { wallets: walletsEvm } = useWallets();

  const allWallets = useMemo((): WalletInfo[] => {
    return walletsEvm.map((wallet) => ({
      address: wallet.address,
      type: "ethereum" as const,
      name: wallet.address,
    }));
  }, [walletsEvm]);

  const [selectedWallet, setSelectedWallet] = useState<WalletInfo | null>(null);

  useEffect(() => {
    if (allWallets.length > 0 && !selectedWallet) {
      setSelectedWallet(allWallets[0]);
    }
  }, [allWallets, selectedWallet]);

  const handleSignMessageEvm = async () => {
    if (!selectedWallet) {
      showErrorToast("Please select a Payy wallet");
      return;
    }
    try {
      const message = "Hello from Moneyy Wallet on Payy";
      const { signature } = await signMessageEvm(
        { message },
        { address: selectedWallet.address }
      );
      showSuccessToast(`Payy message signed: ${signature.slice(0, 10)}...`);
    } catch (error) {
      console.log(error);
      showErrorToast("Failed to sign Payy message");
    }
  };

  const handleSignTransactionEvm = async () => {
    if (!selectedWallet) {
      showErrorToast("Please select a Payy wallet");
      return;
    }
    try {
      const transaction = await signTransactionEvm(
        { to: selectedWallet.address, value: 0 },
        { address: selectedWallet.address }
      );
      const result =
        typeof transaction === "string"
          ? transaction
          : JSON.stringify(transaction);
      showSuccessToast(`Payy transaction signed: ${result.slice(0, 20)}...`);
    } catch (error) {
      console.log(error);
      showErrorToast("Failed to sign Payy transaction");
    }
  };

  const handleSendTransactionEvm = async () => {
    if (!selectedWallet) {
      showErrorToast("Please select a Payy wallet");
      return;
    }
    try {
      const transaction = await sendTransactionEvm(
        { to: selectedWallet.address, value: 0 },
        { address: selectedWallet.address }
      );
      const result =
        typeof transaction === "string"
          ? transaction
          : JSON.stringify(transaction);
      showSuccessToast(`Payy transaction sent: ${result.slice(0, 20)}...`);
    } catch (error) {
      console.log(error);
      showErrorToast("Failed to send Payy transaction");
    }
  };

  const handleSignTypedData = async () => {
    if (!selectedWallet) {
      showErrorToast("Please select a Payy wallet");
      return;
    }
    try {
      const typedData = {
        domain: {
          name: "Moneyy Wallet",
          version: "1",
          chainId: 7298,
          verifyingContract: "0xCcCCccccCCCCcCCCCCCcCcCccCcCCCcCcccccccC",
        },
        types: {
          Person: [
            { name: "name", type: "string" },
            { name: "wallet", type: "address" },
          ],
          Mail: [
            { name: "from", type: "Person" },
            { name: "to", type: "Person" },
            { name: "contents", type: "string" },
          ],
        },
        primaryType: "Mail",
        message: {
          from: {
            name: "Moneyy Wallet",
            wallet: selectedWallet.address,
          },
          to: {
            name: "Moneyy Wallet",
            wallet: selectedWallet.address,
          },
          contents: "Hello from Payy!",
        },
      };

      const { signature } = await signTypedData(typedData, {
        address: selectedWallet.address,
      });
      showSuccessToast(`Payy typed data signed: ${signature.slice(0, 10)}...`);
    } catch (error) {
      console.log(error);
      showErrorToast("Failed to sign Payy typed data");
    }
  };

  const handleSignRawHash = async () => {
    if (!selectedWallet) {
      showErrorToast("Please select a Payy wallet");
      return;
    }
    try {
      const embeddedWallet = walletsEvm.find(
        (wallet) =>
          wallet.walletClientType === "privy" &&
          wallet.address === selectedWallet.address
      );

      if (!embeddedWallet) {
        showErrorToast(
          "Selected wallet must be an embedded Moneyy wallet for raw hash signing"
        );
        return;
      }

      const provider = await (embeddedWallet as any).getProvider();
      const rawHash =
        "0x6503b027a625549f7be691646404f275f149d17a119a6804b855bac3030037aa";

      const signature = await provider.request({
        method: "secp256k1_sign",
        params: [rawHash],
      });

      showSuccessToast(`Payy raw hash signed: ${signature.slice(0, 10)}...`);
    } catch (error) {
      console.log(error);
      showErrorToast("Failed to sign Payy raw hash");
    }
  };

  const availableActions = [
    {
      name: "Sign message (Payy)",
      function: handleSignMessageEvm,
      disabled: !selectedWallet,
    },
    {
      name: "Sign typed data (Payy)",
      function: handleSignTypedData,
      disabled: !selectedWallet,
    },
    {
      name: "Sign raw hash (Payy)",
      function: handleSignRawHash,
      disabled: !selectedWallet,
    },
    {
      name: "Sign transaction (Payy)",
      function: handleSignTransactionEvm,
      disabled: !selectedWallet,
    },
    {
      name: "Send transaction (Payy)",
      function: handleSendTransactionEvm,
      disabled: !selectedWallet,
    },
  ];

  return (
    <Section
      name="Wallet actions"
      description={
        "Sign messages, typed data, raw hashes, and transactions on Payy. This integration is locked to Payy only."
      }
      filepath="src/components/sections/wallet-actions"
      actions={availableActions}
    >
      <div className="mb-4">
        <label
          htmlFor="wallet-select"
          className="block text-sm font-medium mb-2"
        >
          Select wallet:
        </label>
        <div className="relative">
          <select
            id="wallet-select"
            value={selectedWallet?.address || ""}
            onChange={(e) => {
              const wallet = allWallets.find(
                (w) => w.address === e.target.value
              );
              setSelectedWallet(wallet || null);
            }}
            className="w-full pl-3 pr-8 py-2 border border-[var(--border)] rounded-md bg-[var(--surface-elevated)] text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)] appearance-none"
          >
            {allWallets.length === 0 ? (
              <option value="">No wallets available</option>
            ) : (
              <>
                <option value="">Select a wallet</option>
                {allWallets.map((wallet) => (
                  <option key={wallet.address} value={wallet.address}>
                    {wallet.address} [payy]
                  </option>
                ))}
              </>
            )}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
            <svg
              className="w-4 h-4 text-[var(--muted)]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
      </div>
    </Section>
  );
};

export default WalletActions;
