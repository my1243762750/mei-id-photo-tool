import { NextRequest } from "next/server"
import { editIdPhoto } from "../../../lib/mei-idphoto"

export const maxDuration = 120

export function POST(req: NextRequest) {
  return editIdPhoto(req, false)
}
