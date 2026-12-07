import type { Request, Response } from "express";
import { asyncHandler } from "@/utils/asyncHandler";
import { ApiError } from "@/utils/ApiError";
import * as userService from "./user.service";
import type {
  CreateUserBody,
  ListUsersQuery,
  UpdateUserBody,
} from "./user.schema";

function actorOf(req: Request): userService.Actor {
  if (!req.user) throw ApiError.unauthorized();
  return req.user;
}

export const listUsersHandler = asyncHandler(async (req: Request, res: Response) => {
  const result = await userService.listUsers(req.query as unknown as ListUsersQuery);
  res.status(200).json({ success: true, ...result });
});

export const getUserHandler = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.getUser(req.params.id);
  res.status(200).json({ success: true, data: user });
});

export const createUserHandler = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.createUser(actorOf(req), req.body as CreateUserBody);
  res.status(201).json({ success: true, data: user });
});

export const updateUserHandler = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.updateUser(actorOf(req), req.params.id, req.body as UpdateUserBody);
  res.status(200).json({ success: true, data: user });
});

export const deactivateUserHandler = asyncHandler(async (req: Request, res: Response) => {
  await userService.deactivateUser(actorOf(req), req.params.id);
  res.status(204).send();
});
