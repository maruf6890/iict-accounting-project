// import * as React from "react";

// interface AuthCardProps {
//   title: string;
//   subtitle?: string;
//   children: React.ReactNode;
//   footer?: React.ReactNode;
// }

// export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
//   return (
//     <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-neutral-100 via-white to-neutral-100 p-4 sm:p-8">
//       {/* Ambient background glow */}
//       <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-red-200/40 blur-3xl" />
//       <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-amber-200/40 blur-3xl" />

//       <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-black/5 bg-white shadow-[0_20px_70px_-15px_rgba(0,0,0,0.25)] lg:grid-cols-2 lg:min-h-[680px]">
//         {/* Left: form panel */}
//         <div className="flex flex-col justify-center px-8 py-14 sm:px-14 lg:px-20">
//           {/* Brand */}
//           <div className="mb-12 flex items-center gap-3">
//             <img
//               src="/iict2.png"
//               alt="IICT Logo"
//               className="h-9 w-9 object-contain"
//             />
//             <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-800">
//               Accounts and Budget Portal
//             </span>
//           </div>

//           {/* Title */}
//           <div className="mb-10 space-y-2">
//             <h1 className="font-serif text-4xl font-medium tracking-tight text-neutral-900 sm:text-[2.75rem]">
//               {title}
//             </h1>
//             {subtitle && (
//               <p className="text-[15px] leading-relaxed text-neutral-500">
//                 {subtitle}
//               </p>
//             )}
//           </div>

//           {/* Form content */}
//           <div className="space-y-5">
//             {children}
//           </div>

//           {/* Footer */}
//           {footer && (
//             <div className="mt-10 text-sm text-neutral-500">
//               {footer}
//             </div>
//           )}

//           {/* Bottom links, like the reference */}
//           <div className="mt-auto pt-16 text-xs text-neutral-400">
//             <span className="space-x-3">
//               <a href="#" className="hover:text-neutral-600 hover:underline">Support</a>
//               <span>•</span>
//               <a href="#" className="hover:text-neutral-600 hover:underline">Terms</a>
//               <span>•</span>
//               <a href="#" className="hover:text-neutral-600 hover:underline">Privacy</a>
//             </span>
//           </div>
//         </div>

//         {/* Right: image panel */}
//         <div className="relative hidden lg:block">
//           <img
//             src="/iict-campus.jpeg"
//             alt="IICT, SUST Campus"
//             className="h-full w-full object-cover object-center"
//           />
//           <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/10" />
//           <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent" />
//         </div>
//       </div>
//     </div>
//   );
// }
import * as React from "react";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}


export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-neutral-700 p-4 sm:p-8">
      {/* Doubled background photo: huge, blurred, glowing */}
      <div className="absolute inset-0">
        <img
          src="/iict-campus.jpeg"
          alt=""
          aria-hidden="true"
          className="h-full w-full scale-125 object-cover object-center opacity-90 blur-l"
        />
        <div className="absolute inset-0 bg-neutral-950/40" />
      </div>

      {/* Foreground card */}
      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-amber-50/80 via-white to-transparent shadow-[0_20px_90px_-10px_rgba(0,0,0,0.6)] lg:grid-cols-2 lg:min-h-[680px]">
        {/* Left: form panel */}
        <div className="flex flex-col justify-center px-8 py-14 sm:px-14 lg:px-20">
          {/* Brand */}
          <div className="mb-12 flex items-center gap-3">
            <img
              src="/iict2.png"
              alt="IICT Logo"
              className="h-9 w-9 object-contain"
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-800">
              Accounts and Budget Portal
            </span>
          </div>

          {/* Title */}
          <div className="mb-10 space-y-2">
            <h1 className="font-serif text-4xl font-medium tracking-tight text-neutral-900 sm:text-[2.75rem]">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[15px] leading-relaxed text-neutral-500">
                {subtitle}
              </p>
            )}
          </div>

          {/* Form content */}
          <div className="space-y-5">
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="mt-10 text-sm text-neutral-500">
              {footer}
            </div>
          )}

          {/* Bottom links, like the reference */}
          <div className="mt-auto pt-16 text-xs text-neutral-400">
            <span className="space-x-3">
              <a href="#" className="hover:text-neutral-600 hover:underline">Support</a>
              <span>•</span>
              <a href="#" className="hover:text-neutral-600 hover:underline">Terms</a>
              <span>•</span>
              <a href="#" className="hover:text-neutral-600 hover:underline">Privacy</a>
            </span>
          </div>
        </div>

        {/* Right: sharp foreground photo */}
        <div className="relative hidden lg:block">
          <img
            src="/iict-campus2.jpeg"
            alt="IICT, SUST Campus"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-black/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent" />
        </div>
      </div>
    </div>
  );
}