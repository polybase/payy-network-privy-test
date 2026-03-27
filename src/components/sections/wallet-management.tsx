import { useState, useMemo, useEffect } from "react";
import {
  useImportWallet as useImportWalletEvm,
  usePrivy,
  useWallets,
} from "@privy-io/react-auth";
import Section from "../reusables/section";
import { showSuccessToast, showErrorToast } from "../ui/custom-toast";

type WalletInfo = {
  address: string;
  type: "ethereum";
  name: string;
  isPrivy?: boolean;
};

const WalletManagement = () => {
  const { wallets: walletsEvm } = useWallets();
  const { exportWallet: exportWalletEvm } = usePrivy();
  const { importWallet: importWalletEvm } = useImportWalletEvm();

  const allWallets = useMemo((): WalletInfo[] => {
    return walletsEvm
      .filter((wallet) => wallet.walletClientType === "privy")
      .map((wallet) => ({
        address: wallet.address,
        type: "ethereum" as const,
        name: wallet.address,
        isPrivy: wallet.walletClientType === "privy",
      }));
  }, [walletsEvm]);

  const [selectedWallet, setSelectedWallet] = useState<WalletInfo | null>(null);
  const [privateKey, setPrivateKey] = useState<string>("");

  useEffect(() => {
    if (allWallets.length > 0 && !selectedWallet) {
      setSelectedWallet(allWallets[0]);
    }
  }, [allWallets, selectedWallet]);

  const handleExportWallet = async () => {
    if (!selectedWallet) {
      showErrorToast("Please select a wallet to export");
      return;
    }

    if (!selectedWallet.isPrivy) {
      showErrorToast("Only embedded Moneyy wallets can be exported");
      return;
    }

    try {
      await exportWalletEvm({ address: selectedWallet.address });
      showSuccessToast("Payy wallet exported");
    } catch (error) {
      const message = error?.toString?.() ?? "Failed to export wallet";
      showErrorToast(message);
    }
  };

  const handleImportEthereum = async () => {
    if (!privateKey) {
      showErrorToast("Please enter a private key");
      return;
    }
    try {
      await importWalletEvm({ privateKey });
      showSuccessToast("Payy wallet imported successfully");
      setPrivateKey("");
    } catch (error) {
      const message = error?.toString?.() ?? "Failed to import Payy wallet";
      showErrorToast(message);
    }
  };

  const isPrivateKeyEmpty = !privateKey.trim();

  const availableActions = [
    {
      name: "Export selected wallet",
      function: handleExportWallet,
      disabled: !selectedWallet || !selectedWallet.isPrivy,
    },
    {
      name: "Import wallet (Payy)",
      function: handleImportEthereum,
      disabled: isPrivateKeyEmpty,
    },
  ];

  return (
    <Section
      name="Wallet management"
      description={
        "Export your embedded Payy wallet or import an external private key for the Payy network."
      }
      filepath="src/components/sections/wallet-management"
      actions={availableActions}
    >
      <div className="mb-4">
        <label
          htmlFor="wallet-management-select"
          className="block text-sm font-medium mb-2"
        >
          Select wallet to export:
        </label>
        <div className="relative">
          <select
            id="wallet-management-select"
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

      <div className="mt-4">
        <label className="block text-sm font-medium mb-2">
          Private key for Payy wallet import
        </label>
        <input
          value={privateKey}
          onChange={(e) => setPrivateKey(e.target.value)}
          placeholder="Enter private key to import wallet: 0x..."
          className="w-full px-3 py-2 border border-[var(--border)] rounded-md bg-[var(--surface-elevated)] text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
        />
      </div>
    </Section>
  );
};

export default WalletManagement;
