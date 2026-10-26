import type { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ApiError } from "@/utils/ApiError";
import type { ChangePasswordBody, LoginBody, LogoutBody, RefreshBody, UpdateMeBody } from "./auth.schema";
import type { UploadKind } from "@/utils/file-storage";
import * as authService from "./auth.service";

function ctxFromReq(req: Request) {
  return {
    ipAddress: req.ip,
    userAgent: req.headers["user-agent"],
  };
}

export const loginHandler = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as LoginBody;
  const result = await authService.login(email, password, ctxFromReq(req));
  res.status(200).json({ success: true, data: result });
});

export const refreshHandler = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body as RefreshBody;
  const tokens = await authService.refresh(refreshToken, ctxFromReq(req));
  res.status(200).json({ success: true, data: tokens });
});

export const logoutHandler = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body as LogoutBody;
  await authService.logout(refreshToken);
  res.status(204).send();
});

export const meHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const user = await authService.me(req.user.sub);
  res.status(200).json({ success: true, data: user });
});

export const changePasswordHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const { currentPassword, newPassword } = req.body as ChangePasswordBody;
  await authService.changePassword(req.user.sub, currentPassword, newPassword);
  res.status(204).send();
});

export const updateMeHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const user = await authService.updateMe(req.user.sub, req.body as UpdateMeBody);
  res.status(200).json({ success: true, data: user });
});

export const myActivityHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const { limit } = req.query as unknown as { limit: number };
  res.status(200).json({ success: true, data: await authService.listMyActivity(req.user.sub, limit) });
});

export const uploadMyImageHandler = (kind: UploadKind) =>
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const user = await authService.setMyImage(req.user.sub, kind, req.body as Buffer);
    res.status(200).json({ success: true, data: user });
  });

export const removeMyImageHandler = (kind: UploadKind) =>
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) throw ApiError.unauthorized();
    const user = await authService.removeMyImage(req.user.sub, kind);
    res.status(200).json({ success: true, data: user });
  });
