import { Navigate, Route, Routes } from "react-router-dom"
import FloatingShape from "./components/FloatingShape"
import ForgotPasswordPage from "./pages/ForgotPasswordPage"
import LoginPage from "./pages/LoginPage"
import ResetPasswordPage from "./pages/ResetPasswordPage"
import SignupPage from "./pages/SignupPage"
import VerifyEmailPage from "./pages/VerifyEmailPage"

const App = () => {
  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-[#111512] text-[#eee9df]">
      <FloatingShape
        color="bg-[#c6ab79]/20"
        size="h-56 w-56"
        top="-5rem"
        left="-6rem"
        pathX={["0vw", "52vw", "68vw", "0vw"]}
        pathY={["0vh", "12vh", "64vh", "0vh"]}
        duration={32}
      />
      <FloatingShape
        color="bg-[#829986]/18"
        size="h-64 w-64"
        top="12%"
        right="-8rem"
        pathX={["0vw", "-48vw", "-28vw", "0vw"]}
        pathY={["0vh", "32vh", "62vh", "0vh"]}
        duration={32}
        delay={10.67}
      />
      <FloatingShape
        color="bg-[#95879b]/15"
        size="h-48 w-48"
        bottom="-7rem"
        left="30%"
        pathX={["0vw", "28vw", "54vw", "0vw"]}
        pathY={["0vh", "-42vh", "-12vh", "0vh"]}
        duration={32}
        delay={21.33}
      />

      <header className="absolute inset-x-0 top-0 z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-7">
        <a href="/" className="flex items-center gap-3 text-sm font-medium tracking-[0.22em] text-[#eee9df]">
          <span className="size-2 rounded-full bg-[#c4ad80]" />
          ACCOUNT
        </a>
        <span className="hidden text-[11px] tracking-[0.18em] text-white/40 sm:block">
          PRIVATE BY DESIGN
        </span>
      </header>

      <main className="relative z-10 grid min-h-screen place-items-center px-5 py-24">
        <div className="w-full max-w-md rounded-3xl border border-white/[0.09] bg-white/[0.045] p-7 shadow-[0_24px_100px_-40px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-9">
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </main>

      <footer className="absolute inset-x-0 bottom-0 z-10 px-6 py-6 text-center text-[10px] tracking-[0.2em] text-white/35">
        SECURE ACCESS
      </footer>
    </div>
  )
}

export default App
