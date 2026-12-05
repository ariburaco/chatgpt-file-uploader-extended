import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { DEFAULT_CHUNCK_SIZE, DEFAULT_OVERLAP_SIZE } from "./constants";

export async function splitText(
  text: string,
  chunkSize: number = DEFAULT_CHUNCK_SIZE,
  overlapSize: number = DEFAULT_OVERLAP_SIZE
): Promise<string[]> {
  const size = chunkSize > 0 ? chunkSize : DEFAULT_CHUNCK_SIZE;
  if (text.length <= size) return [text];

  // The splitter throws when the overlap is not smaller than the chunk.
  const overlap = Math.max(0, Math.min(overlapSize, size - 1));
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: size,
    chunkOverlap: overlap,
  });
  return splitter.splitText(text);
}
