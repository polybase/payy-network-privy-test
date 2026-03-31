# Using Payy Network with Privy

Payy Network is an EVM-compatible network, so you can use Privy’s React SDK to authenticate users, create embedded wallets, and sign or send transactions on Payy.

This recipe is based on the `moneyy-wallet` repo and shows how to:

1. Configure Privy for Payy Network testnet
2. Create an embedded wallet
3. Sign messages, typed data, raw hashes, and transactions
4. Send native PUSD transactions on Payy
5. Optionally add delegated signers

## Repo context

This repo configures Privy around a custom Payy chain with:

- **Chain name:** Payy Network Testnet
- **Chain ID:** `7298`
- **RPC URL:** `https://rpc.testnet.payy.network`
- **Explorer:** `https://blockscout.testnet.payy.network`
- **Native currency:** `PUSD`

The app is intentionally locked to Payy as its only supported EVM network.

## Prerequisites

Before implementing Payy support, make sure you have:

- A Privy app in the [Privy Dashboard](https://dashboard.privy.io)
- A React app using `@privy-io/react-auth`
- A Payy RPC endpoint available to your frontend or backend
- A `.env` file with your Privy app ID

In this repo, the example environment looks like:

```env
VITE_PRIVY_APP_ID=your-app-id
# Optional: Uncomment and set if you want to use the Signers feature
# VITE_PRIVY_SIGNER_ID=your-signer-id
```

## Install dependencies

This repo uses:

```bash
npm install @privy-io/react-auth @privy-io/chains viem
```

## 1. Configure Privy for Payy Network

Define the Payy testnet chain with viem, then pass it into `PrivyProvider` as both the default and only supported chain.

```tsx
import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { defineChain } from "viem";
import { addRpcUrlOverrideToChain } from "@privy-io/chains";
import { PrivyProvider } from "@privy-io/react-auth";

import App from "./App";

const payyTestnet = addRpcUrlOverrideToChain(
  defineChain({
    id: 7298,
    name: "Payy Network Testnet",
    network: "payy-testnet",
    nativeCurrency: {
      decimals: 18,
      name: "Payy USD",
      symbol: "PUSD",
    },
    rpcUrls: {
      default: {
        http: ["https://rpc.testnet.payy.network"],
      },
    },
    blockExplorers: {
      default: {
        name: "Payy Blockscout",
        url: "https://blockscout.testnet.payy.network",
      },
    },
    testnet: true,
  }),
  "https://rpc.testnet.payy.network"
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PrivyProvider
      appId={import.meta.env.VITE_PRIVY_APP_ID!}
      config={{
        defaultChain: payyTestnet,
        supportedChains: [payyTestnet],
      }}
    >
      <App />
    </PrivyProvider>
  </StrictMode>
);
```

### Why this matters

This is the key step that makes Privy operate against Payy instead of a default EVM chain. In `moneyy-wallet`, the app is explicitly constrained to Payy by setting:

- `defaultChain: payyTestnet`
- `supportedChains: [payyTestnet]`

That gives users a Payy-first embedded wallet experience.

## 2. Authenticate users with Privy

Once `PrivyProvider` is configured, use `usePrivy()` to authenticate users.

```tsx
import { usePrivy } from "@privy-io/react-auth";

function Landing() {
  const { ready, authenticated, login, logout } = usePrivy();

  if (!ready) return <div>Loading...</div>;

  if (!authenticated) {
    return <button onClick={login}>Get started</button>;
  }

  return <button onClick={logout}>Logout</button>;
}
```

In this repo, the entry flow is just:

```tsx
const { ready, authenticated, logout, login } = usePrivy();
```

and unauthenticated users are prompted to sign in before creating or using a Payy wallet.

## 3. Create a Payy wallet

Because Payy is EVM-compatible, you create the user wallet using Privy’s standard EVM wallet creation flow.

```tsx
import { useCreateWallet } from "@privy-io/react-auth";

function CreatePayyWallet() {
  const { createWallet } = useCreateWallet({
    onSuccess: ({ wallet }) => {
      console.log("Created Payy wallet", wallet.address);
    },
    onError: (error) => {
      console.error("Payy wallet creation failed", error);
    },
  });

  const handleCreateWallet = async () => {
    await createWallet({
      createAdditional: true,
    });
  };

  return <button onClick={handleCreateWallet}>Create Payy wallet</button>;
}
```

This is exactly how `moneyy-wallet` creates embedded wallets for Payy.

## 4. Access the user’s Payy wallets

Use `useWallets()` to retrieve the user’s wallets.

```tsx
import { useWallets } from "@privy-io/react-auth";

function WalletList() {
  const { wallets } = useWallets();

  return (
    <ul>
      {wallets.map((wallet) => (
        <li key={wallet.address}>{wallet.address}</li>
      ))}
    </ul>
  );
}
```

In this repo, the app prefers an embedded wallet for Payy actions:

```tsx
const primaryWallet =
  wallets.find((wallet) => wallet.walletClientType === "privy") ||
  wallets.find((wallet) => wallet.walletClientType === "privy_v2") ||
  wallets[0];
```

That’s a good pattern if you want to favor Privy-managed wallets over imported or external ones.

## 5. Sign messages, typed data, and transactions on Payy

The repo shows a straightforward Privy SDK setup for common signing workflows.

### Sign a message

```tsx
import { useSignMessage } from "@privy-io/react-auth";

function SignMessage({ address }: { address: string }) {
  const { signMessage } = useSignMessage();

  const handleSign = async () => {
    const { signature } = await signMessage(
      { message: "Hello from Moneyy Wallet on Payy" },
      { address }
    );

    console.log(signature);
  };

  return <button onClick={handleSign}>Sign message</button>;
}
```

### Sign typed data

```tsx
import { useSignTypedData } from "@privy-io/react-auth";

function SignTypedData({ address }: { address: string }) {
  const { signTypedData } = useSignTypedData();

  const handleSign = async () => {
    const { signature } = await signTypedData(
      {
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
          from: { name: "Moneyy Wallet", wallet: address },
          to: { name: "Moneyy Wallet", wallet: address },
          contents: "Hello from Payy!",
        },
      },
      { address }
    );

    console.log(signature);
  };

  return <button onClick={handleSign}>Sign typed data</button>;
}
```

### Sign a transaction

```tsx
import { useSignTransaction } from "@privy-io/react-auth";

function SignTransaction({ address }: { address: string }) {
  const { signTransaction } = useSignTransaction();

  const handleSign = async () => {
    const transaction = await signTransaction(
      { to: address, value: 0 },
      { address }
    );

    console.log(transaction);
  };

  return <button onClick={handleSign}>Sign transaction</button>;
}
```

### Send a transaction with Privy’s standard hook

```tsx
import { useSendTransaction } from "@privy-io/react-auth";

function SendTransaction({ address }: { address: string }) {
  const { sendTransaction } = useSendTransaction();

  const handleSend = async () => {
    const tx = await sendTransaction(
      { to: address, value: 0 },
      { address }
    );

    console.log(tx);
  };

  return <button onClick={handleSend}>Send transaction</button>;
}
```

This works well for generic EVM interactions on Payy once the chain is configured in `PrivyProvider`.

## 6. Sign a raw hash with `secp256k1_sign`

One useful repo-specific detail is direct raw-hash signing through the embedded wallet provider.

This is helpful when you need lower-level signing control for custom transaction flows or backend-coordinated actions.

```tsx
import { useWallets } from "@privy-io/react-auth";

function SignRawHash({ address }: { address: string }) {
  const { wallets } = useWallets();

  const handleSign = async () => {
    const embeddedWallet = wallets.find(
      (wallet) =>
        wallet.walletClientType === "privy" && wallet.address === address
    );

    if (!embeddedWallet) {
      throw new Error("Embedded Payy wallet not found");
    }

    const provider = await (embeddedWallet as any).getProvider();
    const rawHash =
      "0x6503b027a625549f7be691646404f275f149d17a119a6804b855bac3030037aa";

    const signature = await provider.request({
      method: "secp256k1_sign",
      params: [rawHash],
    });

    console.log(signature);
  };

  return <button onClick={handleSign}>Sign raw hash</button>;
}
```

If you want to replicate the repo closely, this is the exact Privy provider method it uses.

## 7. Send native PUSD on Payy by signing and broadcasting manually

The `moneyy-wallet` repo includes a more custom Payy-native transfer flow than the standard Privy `useSendTransaction` hook.

Instead of relying only on the hook, it:

1. Fetches the sender nonce from a Payy RPC endpoint
2. Uses the embedded wallet’s Ethereum provider to call `eth_signTransaction`
3. Broadcasts the raw transaction with `eth_sendRawTransaction`

This is useful if you want tighter control over:

- nonce handling
- fee fields
- the exact transaction object being signed
- custom RPC routing through your own backend path

### Example

```tsx
import { useWallets } from "@privy-io/react-auth";
import { isAddress, parseUnits, toHex } from "viem";

const PAYY_RPC_URL = "/moneyy-wallet/rpc";
const PUSD_DECIMALS = 18;

function SendNativePUSD() {
  const { wallets } = useWallets();

  const handleSend = async (sendTo: string, sendAmount: string) => {
    const primaryWallet =
      wallets.find((wallet) => wallet.walletClientType === "privy") ||
      wallets.find((wallet) => wallet.walletClientType === "privy_v2") ||
      wallets[0];

    if (!primaryWallet?.address) {
      throw new Error("No Payy wallet available");
    }

    if (!isAddress(sendTo)) {
      throw new Error("Invalid Payy address");
    }

    const embeddedWallet =
      wallets.find(
        (wallet) =>
          wallet.address === primaryWallet.address &&
          (wallet.walletClientType === "privy" ||
            wallet.walletClientType === "privy_v2")
      ) ||
      wallets.find(
        (wallet) =>
          wallet.walletClientType === "privy" ||
          wallet.walletClientType === "privy_v2"
      );

    if (!embeddedWallet || !("getEthereumProvider" in embeddedWallet)) {
      throw new Error("No embedded Payy wallet provider available");
    }

    const provider = await (embeddedWallet as any).getEthereumProvider();
    const value = parseUnits(sendAmount, PUSD_DECIMALS);
    const payyFeePerGas = 1_000_000_000n;

    const nonceResponse = await fetch(PAYY_RPC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_getTransactionCount",
        params: [primaryWallet.address, "pending"],
      }),
    });

    const nonceData = await nonceResponse.json();
    const nonceHex = nonceData?.result || "0x0";

    const rawTx = await provider.request({
      method: "eth_signTransaction",
      params: [
        {
          from: primaryWallet.address,
          to: sendTo,
          value: toHex(value),
          chainId: toHex(7298),
          gas: toHex(21000n),
          nonce: nonceHex,
          type: toHex(2),
          maxFeePerGas: toHex(payyFeePerGas),
          maxPriorityFeePerGas: toHex(payyFeePerGas),
        },
      ],
    });

    const broadcastResponse = await fetch(PAYY_RPC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_sendRawTransaction",
        params: [rawTx],
      }),
    });

    const broadcastData = await broadcastResponse.json();

    if (broadcastData.error) {
      throw new Error(broadcastData.error.message || "Broadcast failed");
    }

    console.log("Transaction hash:", broadcastData.result);
  };

  return null;
}
```

### Notes on this approach

A few important details are specific to this repo’s Payy implementation:

- It assumes **18 decimals** for `PUSD`
- It uses **chain ID 7298**
- It uses a fixed **EIP-1559 fee setting** of `1_000_000_000` wei for both `maxFeePerGas` and `maxPriorityFeePerGas`
- It signs via the embedded wallet provider’s `eth_signTransaction`
- It broadcasts over a custom app route: `/moneyy-wallet/rpc`

If you’re deploying this yourself, you may want to replace `/moneyy-wallet/rpc` with:

- your own backend RPC proxy, or
- a direct Payy RPC endpoint if appropriate for your frontend architecture

## 8. Read balances from Payy RPC

The repo also reads the native PUSD balance directly from JSON-RPC.

```tsx
const response = await fetch("/moneyy-wallet/rpc", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "eth_getBalance",
    params: [walletAddress, "latest"],
  }),
});

const data = await response.json();
const balance = BigInt(data.result);
```

That’s a clean option when you want wallet state from your own infrastructure instead of relying on a higher-level SDK abstraction.

## 9. Fund wallets with Privy

The repo includes a basic Privy funding flow as well:

```tsx
import { useFundWallet, useWallets } from "@privy-io/react-auth";

function FundPayyWallet() {
  const { wallets } = useWallets();
  const { fundWallet } = useFundWallet();

  const handleFund = () => {
    const wallet = wallets[0];

    fundWallet({
      address: wallet.address,
      options: {
        amount: "1",
        asset: "native-currency",
      },
    });
  };

  return <button onClick={handleFund}>Fund PUSD</button>;
}
```

Whether this is available in your app depends on your Privy setup and supported funding methods.

## 10. Add delegated signers

If you want offline or delegated execution, the repo supports Privy signers via `useSigners()`.

```tsx
import { useSigners } from "@privy-io/react-auth";

function ManageSigners({ address }: { address: string }) {
  const { addSigners, removeSigners } = useSigners();
  const signerId = import.meta.env.VITE_PRIVY_SIGNER_ID;

  const handleAdd = async () => {
    await addSigners({
      address,
      signers: [
        {
          signerId,
          policyIds: [],
        },
      ],
    });
  };

  const handleRemove = async () => {
    await removeSigners({ address });
  };

  return (
    <>
      <button onClick={handleAdd}>Add signer</button>
      <button onClick={handleRemove}>Remove signer</button>
    </>
  );
}
```

This is useful for flows like:

- scheduled payments
- limit-order execution
- backend-approved actions
- user-offline signing policies

## 11. Import and export wallets

The repo also exposes wallet portability features for embedded Payy wallets.

### Export an embedded wallet

```tsx
import { usePrivy } from "@privy-io/react-auth";

function ExportWallet({ address }: { address: string }) {
  const { exportWallet } = usePrivy();

  const handleExport = async () => {
    await exportWallet({ address });
  };

  return <button onClick={handleExport}>Export wallet</button>;
}
```

### Import an existing wallet by private key

```tsx
import { useImportWallet } from "@privy-io/react-auth";

function ImportWallet() {
  const { importWallet } = useImportWallet();

  const handleImport = async () => {
    await importWallet({
      privateKey: "0x...",
    });
  };

  return <button onClick={handleImport}>Import wallet</button>;
}
```

## End-to-end pattern

If you want to model your own Payy integration after this repo, the full flow is:

1. Configure `PrivyProvider` with a custom Payy chain
2. Authenticate users with Privy
3. Create an embedded EVM wallet with `useCreateWallet()`
4. Prefer the embedded wallet from `useWallets()`
5. Use Privy hooks for message signing, typed-data signing, and standard transactions
6. Use the embedded provider directly for raw hash signing or manual `eth_signTransaction`
7. Broadcast raw transactions to Payy through your chosen RPC path
8. Optionally add delegated signers and wallet import/export

## When to use which transaction path

For Payy, there are really two good options shown by this repo:

### Use `useSendTransaction()` when:

- you want the simplest EVM send flow
- your transaction is a standard Payy-compatible EVM transaction
- you don’t need custom nonce or fee handling

### Use `eth_signTransaction` + `eth_sendRawTransaction` when:

- you want explicit control over nonce, gas, and transaction payloads
- you want to route RPC through your own backend path
- you’re building a custom wallet UX around PUSD transfers
- you need lower-level control than the standard hook provides

## Reference implementation files

The key files in this repo are:

- `src/main.tsx` — custom Payy chain + `PrivyProvider`
- `src/components/sections/create-a-wallet.tsx` — embedded wallet creation
- `src/components/sections/wallet-actions.tsx` — sign message, typed data, raw hash, transaction send/sign
- `src/components/sections/home-wallet.tsx` — Payy-native balance lookup and raw transaction broadcast
- `src/components/sections/signers.tsx` — delegated signers
- `src/components/sections/wallet-management.tsx` — import/export
- `.env.example` — Privy environment variables

## Summary

To use Privy on Payy Network in the style of `moneyy-wallet`:

- define Payy as a custom EVM chain
- make it the only supported Privy chain
- create embedded EVM wallets with Privy
- use standard Privy hooks for auth and signing
- use the embedded provider directly for raw Payy transaction signing when you need more control
- broadcast through a Payy RPC endpoint or your own proxy

That gives you a Payy-specific wallet UX while still staying inside Privy’s normal React SDK model.
