import { useState } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { ToastContainer } from "react-toastify";

import { FullScreenLoader } from "./components/ui/fullscreen-loader";
import { Header } from "./components/ui/header";
import CreateAWallet from "./components/sections/create-a-wallet";
import UserObject from "./components/sections/user-object";
import { ArrowLeftIcon } from "@heroicons/react/16/solid";
import FundWallet from "./components/sections/fund-wallet";
import LinkAccounts from "./components/sections/link-accounts";
import UnlinkAccounts from "./components/sections/unlink-accounts";
import WalletActions from "./components/sections/wallet-actions";
import Signers from "./components/sections/signers";
import WalletManagement from "./components/sections/wallet-management";
import MFA from "./components/sections/mfa";
import HomeWallet from "./components/sections/home-wallet";

type Tab = "home" | "config";

function App() {
  const { ready, authenticated, logout, login } = usePrivy();
  const [activeTab, setActiveTab] = useState<Tab>("home");

  if (!ready) {
    return <FullScreenLoader />;
  }

  return (
    <div className="bg-transparent text-[var(--foreground)] md:max-h-[100vh] md:overflow-hidden">
      <Header />
      {authenticated ? (
        <section className="w-full flex flex-col md:flex-row md:h-[calc(100vh-60px)]">
          <div className="flex-grow overflow-y-auto h-full p-4 pl-8">
            <div className="flex items-center justify-between gap-4 mt-2 mb-6">
              <div className="flex flex-wrap gap-2">
                <button
                  className={activeTab === "home" ? "button-primary" : "button"}
                  onClick={() => setActiveTab("home")}
                >
                  Home
                </button>
                <button
                  className={activeTab === "config" ? "button-primary" : "button"}
                  onClick={() => setActiveTab("config")}
                >
                  Config
                </button>
              </div>

              <button className="button" onClick={logout}>
                <ArrowLeftIcon className="h-4 w-4" strokeWidth={2} /> Logout
              </button>
            </div>

            {activeTab === "home" ? (
              <HomeWallet />
            ) : (
              <div>
                <CreateAWallet />
                <FundWallet />
                <LinkAccounts />
                <UnlinkAccounts />
                <WalletActions />
                <Signers />
                <WalletManagement />
                <MFA />
              </div>
            )}
          </div>
          <UserObject />
        </section>
      ) : (
        <section className="w-full flex flex-row justify-center items-center h-[calc(100vh-60px)] relative">
          <img
            src="./BG.svg"
            alt="Background"
            className="absolute inset-0 w-full h-full object-cover z-0"
          />
          <div className="z-10 flex flex-col items-center justify-center w-full h-full">
            <div className="flex h-10 items-center justify-center rounded-[20px] border border-[var(--accent)] bg-[rgba(224,255,50,0.08)] px-6 text-lg text-[var(--accent)] font-abc-favorit">
              Moneyy Wallet
            </div>
            <div className="text-center mt-4 text-[var(--foreground)] text-7xl font-medium font-abc-favorit leading-[81.60px]">
              Payy wallet demo
            </div>
            <div className="text-center text-[var(--muted)] text-xl font-normal leading-loose mt-8">
              Sign in and create a Payy wallet
            </div>
            <button
              className="button-primary mt-15 w-full max-w-md rounded-full px-4 py-2 lg:px-8 lg:py-4 lg:text-xl"
              onClick={() => {
                login();
                setTimeout(() => {
                  (
                    document.querySelector(
                      'input[type="email"]'
                    ) as HTMLInputElement
                  )?.focus();
                }, 150);
              }}
            >
              Get started
            </button>
          </div>
        </section>
      )}

      <ToastContainer
        position="top-center"
        autoClose={5000}
        hideProgressBar
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable={false}
        pauseOnHover
        limit={1}
        aria-label="Toast notifications"
        style={{ top: 58 }}
      />
    </div>
  );
}

export default App;
