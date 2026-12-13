import { Router, type IRouter } from "express";
import { spawn } from "node:child_process";
import { db, studentProfilesTable } from "@workspace/db";
import { AnalyzeApplicantInsightsBody } from "@workspace/api-zod";
import { generateApplicantInsights } from "../lib/ai";

const router: IRouter = Router();

function extractPdfText(buffer: Buffer): Promise<string> {
  return new Promise((resolve) => {
    const proc = spawn("pdftotext", ["-", "-"], {
      stdio: ["pipe", "pipe", "pipe"],
    });
    const chunks: Buffer[] = [];
    proc.stdout.on("data", (chunk: Buffer) => chunks.push(chunk));
    proc.on("error", () => resolve(""));
    proc.on("close", () => {
      resolve(Buffer.concat(chunks).toString("utf8").trim());
    });
    proc.stdin.write(buffer);
    proc.stdin.end();
  });
}

async function resolveDocumentText(
  fileName: string | null | undefined,
  rawText: string | null | undefined,
  base64: string | null | undefined,
): Promise<string> {
  if (rawText && rawText.trim()) {
    return rawText.trim();
  }
  if (!base64) {
    return "";
  }
  const cleanBase64 = base64.includes(",") ? base64.split(",").pop() ?? "" : base64;
  const buffer = Buffer.from(cleanBase64, "base64");
  const lower = (fileName ?? "").toLowerCase();

  if (lower.endsWith(".pdf") || buffer.subarray(0, 4).toString("ascii") === "%PDF") {
    const extracted = await extractPdfText(buffer);
    return extracted;
  }

  // Fallback for plain text / markdown / csv / rtf
  return buffer.toString("utf8").replace(/\u0000/g, "").trim();
}

router.post("/insights/analyze", async (req, res, next) => {
  try {
    const parsed = AnalyzeApplicantInsightsBody.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const data = parsed.data;
    const [[profile], resumeContent, transcriptContent] = await Promise.all([
      db.select().from(studentProfilesTable).limit(1),
      resolveDocumentText(data.resumeFileName, data.resumeText, data.resumeBase64),
      resolveDocumentText(
        data.transcriptFileName,
        data.transcriptText,
        data.transcriptBase64,
      ),
    ]);

    req.log.info(
      {
        applicantLevel: data.applicantLevel,
        hasQuery: Boolean(data.query?.trim()),
        resumeChars: resumeContent.length,
        transcriptChars: transcriptContent.length,
      },
      "Generating applicant insights",
    );

    const result = await generateApplicantInsights({
      applicantLevel: data.applicantLevel,
      query: data.query ?? "",
      profile: profile ?? null,
      resumeFileName: data.resumeFileName ?? null,
      resumeContent,
      transcriptFileName: data.transcriptFileName ?? null,
      transcriptContent,
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
