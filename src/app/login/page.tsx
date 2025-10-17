"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabaseClient";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const Login = () => {
  const router = useRouter();

  // State for email & password
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  // ✅ Check if user already logged in
  useEffect(() => {
    async function checkUser() {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        // Redirect to chat if logged in
        router.push("/");
      }
    }
    checkUser();
  }, [router]);

  // ✅ Handle login
  const handleLogin = async () => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pw,
    });

    if (error) {
      console.error("❌ Login error:", error.message);
      alert(error.message);
    } else {
      console.log("✅ Login success! Session:", data.session);
      router.push("/");
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Section */}
      <div className="flex flex-col justify-center items-center w-full lg:w-[50%] px-4 sm:px-8 md:px-12 lg:px-20 py-8 sm:py-12 lg:py-16">
        <div className="w-full max-w-[384px] flex flex-col gap-10">
          {/* Breadcrumb */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1 flex-wrap">
              <span className="login-main-light-txt text-[#130261]">Home</span>
              <Image
                src="/rightArrow.svg"
                alt="right arrow icon"
                width={14}
                height={14}
                priority
              />
              <span className="login-main-dark-txt text-[#130261]">
                Sign in
              </span>
            </div>
            <span className=" text-[#130261] text-[24px] font-medium leading-[36px] tracking-[-0.6px]">
              Sign in to your account
            </span>
            <div className="flex gap-1">
              <span className="login-main-light-2 text-[#130261]">
                Don&apos;t have an account?
              </span>
              <Link href="/signup" className="text-[#a076e9]">
                Sign up
              </Link>
            </div>
          </div>

          {/* Email & Password */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <span className="login-info-text text-[#130261]">
                Email address
              </span>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full py-2 px-3 placeholder-text rounded-[15px] border border-[#D6C8FF] bg-[#F5F0FF] shadow-lg shadow-blue-200/20 hover:bg-[#E9DFFF] hover:border-[#BFA9FF] transition-colors duration-200"
              />
            </div>
            <div className="flex flex-col gap-3 text-[#130261]">
              <span className="login-info-text">Password</span>
              <div className="relative w-full">
                <input
                  type={passwordVisible ? "text" : "password"}
                  placeholder="Password"
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  className="w-full py-2 px-3 placeholder-text rounded-[15px] border border-[#D6C8FF] bg-[#F5F0FF] shadow-lg shadow-blue-200/20 hover:bg-[#E9DFFF] hover:border-[#BFA9FF] transition-colors duration-200"
                />
                <button
                  type="button"
                  onClick={() => setPasswordVisible((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7957ff] hover:text-[#5e36fe] transition"
                >
                  {passwordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            <div>
              <span className="text-[#a076e9] font-semibold cursor-pointer hover:text-[#6D28D9] transition-colors">
                Forgot password?
              </span>
            </div>
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full px-3 h-9 flex justify-center items-center text-[#130261] text-xl font-medium rounded-[15px] border border-[#D6C8FF] bg-[#F5F0FF] shadow-lg shadow-blue-200/20 hover:bg-[#E9DFFF] hover:border-[#BFA9FF] transition-colors duration-200"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="hidden lg:flex flex-col items-center justify-center gap-6 p-6 sm:p-10 md:p-12 lg:p-16 flex-1 bg-gradient-to-b from-[#F5F0FF] to-[#A78BFA] w-full">
        <div className="relative flex flex-col justify-center mb-10 items-center w-[120px] h-[120px] flex-shrink-0">
          {/* Gradient Glow Background */}
          <div className="absolute inset-0 rounded-[30px] bg-gradient-to-br from-[#E0D9FF] via-[#C7B8FF] to-[#A78BFA] blur-2xl opacity-70" />

          {/* Logo Container */}
          <div className="w-[90.219px] h-[90.219px] flex items-center justify-center rounded-[26.981px] border-[2.529px] border-white bg-[#FBFCFF] shadow-[0_3.373px_26.981px_-3.373px_rgba(99,140,243,0.32)]">
            <Image
              src="/Logo.png"
              alt="Main Logo"
              width={78}
              height={78}
              priority
              className="flex-shrink-0 relative z-10"
            />
          </div>
        </div>

        <div className="login-heading-text text-center lg:text-left text-[#130261]">
          Your Smart AI Chat Companion
        </div>
        <p className="login-p-text text-center max-w-xl text-[#130261]">
          Frosty Chat is your smart and trusted chat helper that is aimed at
          making you talk smoother, faster, and smarter. Frosty will allow you
          to do it with more sophisticated AI integration, in which case you can
          help you find the answer to the questions, generate ideas, write the
          messages, and investigate new topics in a breeze. Frosty is always
          ready to give you an immediate boost and valuable interactions whether
          you are at work or studying or simply curious. Connect with the future
          of chat with Frosty and be productive.
        </p>
      </div>
    </div>
  );
};

export default Login;
