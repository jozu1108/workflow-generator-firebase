import { genkit } from "genkit";
import { googleAI } from "@genkit-ai/google-genai";
import { defineDotprompt } from "@genkit-ai/dotprompt";
import * as z from "zod";
import { NextRequest } from "next/server";
import {createApp} from '@genkit-ai/next';

import "@/ai/dev";

export const app = createApp();

export async function GET(req: NextRequest, { params }: any) {
  return app.get(req, { params });
}

export async function POST(req: NextRequest, { params }: any) {
  return app.post(req, { params });
}
