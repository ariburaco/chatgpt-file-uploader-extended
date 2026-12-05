/* eslint-disable no-case-declarations */
import { getFromLocalStorage, saveToLocalStorage } from "@src/helpers";
import {
  BASE_PROMPT,
  DEFAULT_CHUNCK_SIZE,
  LAST_PART_PROMPT,
  MULTI_PART_FILE_PROMPT,
  SINGLE_FILE_PROMPT,
  ZIP_BLACKLIST,
  ZIP_IGNORE_EXTENSION,
  MULTI_PART_FILE_UPLOAD_PROMPT,
  WAIT_TIME,
  DEFAULT_OVERLAP_SIZE,
} from "@src/helpers/constants";
import {
  readPdfFile,
  readWordFile,
  readExcelFile,
  readFilesFromZIPFile,
} from "@src/helpers/filereaders";
import {
  findPromptEditor,
  isGenerating,
  setPromptText,
  submitPrompt,
} from "@src/helpers/chatgpt-dom";
import { getFileKind } from "@src/helpers/file-kind";
import { splitText } from "@src/helpers/split-text";
import { useEffect, useRef, useState } from "react";
import useGoogleAnalytics from "./useGoogleAnalytics";
import { toast } from "react-hot-toast";

const useFileUploader = () => {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [chunkSize, setChunkSize] = useState<number>(DEFAULT_CHUNCK_SIZE);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [currentPart, setCurrentPart] = useState<number>(0);
  const [totalParts, setTotalParts] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const [basePrompt, setBasePrompt] = useState<string>(BASE_PROMPT);
  const [singleFilePrompt, setSingleFilePrompt] =
    useState<string>(SINGLE_FILE_PROMPT);
  const [multipleFilesPrompt, setMultipleFilesPrompt] = useState<string>(
    MULTI_PART_FILE_PROMPT
  );
  const [multipleFilesUpPrompt, setMultipleFilesUpPrompt] = useState<string>(
    MULTI_PART_FILE_UPLOAD_PROMPT
  );
  const [lastPartPrompt, setLastPartPrompt] =
    useState<string>(LAST_PART_PROMPT);

  const [blacklist, setBlacklist] = useState<string[]>(ZIP_BLACKLIST);
  const [ignoreExtensions, setIgnoreExtensions] =
    useState<string[]>(ZIP_IGNORE_EXTENSION);

  const isStopRequestedRef = useRef(false);
  const [isStopRequested, setIsStopRequested] = useState(false);
  const [overlapSize, setOverlapSize] = useState(DEFAULT_OVERLAP_SIZE);

  const { fireEvent } = useGoogleAnalytics();

  const getSettingsFromLocalStorage = async () => {
    const localChunkSize = await getFromLocalStorage<string>("chunkSize");

    const localOverlapSize = await getFromLocalStorage<number>("overlapSize");

    const localBasePrompt = await getFromLocalStorage<string>("basePrompt");

    const localSingleFilePrompt = await getFromLocalStorage<string>(
      "singleFilePrompt"
    );

    const localMultipleFilesPrompt = await getFromLocalStorage<string>(
      "multipleFilesPrompt"
    );

    const localLastPartPrompt = await getFromLocalStorage<string>(
      "lastPartPrompt"
    );

    const localMultipleFilesUpPrompt = await getFromLocalStorage<string>(
      "multipleFilesUpPrompt"
    );

    const localBlacklist = await getFromLocalStorage<string>("blacklist");

    const localIgnoreExtensions = await getFromLocalStorage<string>(
      "ignoreExtensions"
    );

    if (localBlacklist) {
      setBlacklist(localBlacklist.split(","));
    }

    if (localIgnoreExtensions) {
      setIgnoreExtensions(localIgnoreExtensions.split(","));
    }

    if (localChunkSize) {
      setChunkSize(parseInt(localChunkSize));
    }

    if (localBasePrompt) {
      setBasePrompt(localBasePrompt);
    }

    if (localSingleFilePrompt) {
      setSingleFilePrompt(localSingleFilePrompt);
    }

    if (localMultipleFilesPrompt) {
      setMultipleFilesPrompt(localMultipleFilesPrompt);
    }

    if (localLastPartPrompt) {
      setLastPartPrompt(localLastPartPrompt);
    }

    if (localMultipleFilesUpPrompt) {
      setMultipleFilesUpPrompt(localMultipleFilesUpPrompt);
    }

    if (localOverlapSize) {
      setOverlapSize(localOverlapSize);
    }
  };

  const updateLocalStorageSettings = async () => {
    await saveToLocalStorage("basePrompt", basePrompt);
    await saveToLocalStorage("singleFilePrompt", singleFilePrompt);
    await saveToLocalStorage("multipleFilesPrompt", multipleFilesPrompt);
    await saveToLocalStorage("lastPartPrompt", lastPartPrompt);
    await saveToLocalStorage("multipleFilesUpPrompt", multipleFilesUpPrompt);
  };

  const updateBlackListAndIgnoreExtensions = async () => {
    await saveToLocalStorage("blacklist", blacklist.join(","));
    await saveToLocalStorage("ignoreExtensions", ignoreExtensions.join(","));
  };

  async function handleSubmission(file: File) {
    await getSettingsFromLocalStorage();
    setIsSubmitting(true);

    setIsStopRequested(false);
    setTotalParts(0);
    setCurrentPart(0);
    let fileContent = "";
    try {
      switch (getFileKind(file.name, file.type)) {
        case "pdf":
          fileContent = await readPdfFile(file);
          break;
        case "word":
          fileContent = await readWordFile(file);
          break;
        case "excel":
          fileContent = await readExcelFile(file);
          break;
        case "zip":
          fileContent = await readFilesFromZIPFile(
            file,
            blacklist,
            ignoreExtensions
          );
          break;
        case "image":
          toast.error("Image files are not supported anymore.");
          clearState();
          return;
        default:
          fileContent = await readFileAsText(file);
      }
    } catch (error) {
      console.error(error);
      const errorMessage = `Error occurred while reading file: ${error}`;
      setError(errorMessage);
      fireEvent("file_select_error", {
        error_message: errorMessage,
        file_type: file.type,
      });
      clearState();
      return;
    }

    if (fileContent.length === 0 || fileContent === "") {
      const errorMessage = "File content is empty. Aborting...";
      toast.error(errorMessage);

      setError(errorMessage);
      fireEvent("file_select_error", {
        error_message: errorMessage,
        file_type: file.type,
      });
      clearState();
      return;
    }

    try {
      await handleFileContent(fileContent);
    } catch (error) {
      console.error(error);
      const errorMessage = `Error occurred while submitting file: ${error}`;
      setError(errorMessage);
      fireEvent("file_upload_failed", {
        error_message: errorMessage,
        file_type: file.type,
      });
      clearState();
      return;
    }
  }

  const sendPrompt = async (value: string): Promise<boolean> => {
    const editor = findPromptEditor();

    if (!editor) {
      setError("Could not find the ChatGPT prompt box");
      toast.error("Could not find the ChatGPT prompt box");
      return false;
    }

    setPromptText(editor, value);
    // Give the page a moment to enable the send button.
    await wait(400);
    submitPrompt(editor);
    return true;
  };

  async function submitConversation(
    text: string,
    part: number,
    done: boolean,
    totalParts: number
  ) {
    const splittedPrompt = `${part === 1 ? basePrompt : ""}
    ${part === 1 ? multipleFilesPrompt : multipleFilesUpPrompt}`;

    const prePrompt =
      totalParts === 1
        ? singleFilePrompt
        : done
        ? lastPartPrompt
        : splittedPrompt;
    const promptFilename = `Filename: ${fileName || "Unknown"}`;
    const promptPart = `Part ${part} of ${totalParts}:`;
    const prompt = `
${prePrompt}

${promptFilename} 
${promptPart}

${text}`;

    return sendPrompt(prompt.trim());
  }

  const handleFileContent = async (fileContent: string) => {
    // ChatGPT can take minutes on a long part, so wait up to 5 minutes.
    const maxTries = Math.ceil((5 * 60 * 1000) / WAIT_TIME);

    // The splitter adds overlap and breaks on separators, so it can return more
    // chunks than length / chunkSize. Use the real chunk count (fixes #16).
    const splittedDocuments = await splitText(
      fileContent,
      chunkSize,
      overlapSize
    );
    const numChunks = splittedDocuments.length;
    setTotalParts(numChunks);

    async function processChunk(i: number) {
      if (i < numChunks && !isStopRequestedRef.current) {
        const chunk = splittedDocuments[i];
        const part = i + 1;

        // Submit chunk to conversation
        const sent = await submitConversation(
          chunk,
          part,
          i === numChunks - 1,
          numChunks
        );
        if (!sent) {
          clearState();
          return;
        }
        setCurrentPart(part);

        // The stop button can show up a little after sending. Wait for the
        // answer to start (or give up after a few seconds for a fast answer),
        // then wait for it to finish.
        let startTries = 0;
        while (
          !isGenerating() &&
          startTries < 10 &&
          !isStopRequestedRef.current
        ) {
          await wait(500);
          startTries += 1;
        }

        let currentTry = 0;
        while (
          isGenerating() &&
          currentTry < maxTries &&
          !isStopRequestedRef.current
        ) {
          await wait();
          currentTry += 1;
        }

        if (isStopRequestedRef.current) {
          fireEvent("file_upload_cancelled", {
            stopped_at_part: part.toString(),
          });
          clearState();
          return;
        }

        // Let the page settle before the next part.
        await wait();

        if (currentTry >= maxTries) {
          console.error("Max tries exceeded. Exiting...");
          setError("Max tries exceeded. Exiting...");
          clearState();
          return; // Exit the function or handle this case appropriately
        }

        if (!isStopRequestedRef.current) {
          processChunk(i + 1); // Process the next chunk
        }
      } else {
        clearState();
      }
    }

    processChunk(0); // Start the process with the first chunk
  };

  const clearState = () => {
    setIsSubmitting(false);
    setFile(null);
    setFileName("");
    setTotalParts(0);
    setCurrentPart(0);
  };

  const wait = (ms?: number) =>
    new Promise((resolve) => setTimeout(resolve, ms ?? WAIT_TIME));

  const readFileAsText = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event: ProgressEvent<FileReader>) => {
        if (event.target?.result) {
          resolve(event.target.result as string);
        } else {
          reject("No result found");
        }
      };
      reader.onerror = () => {
        reject(`Error occurred while reading file: ${reader.error}`);
      };
      reader.readAsText(file);
    });
  };

  const handleFileInput = (files: FileList) => {
    if (!isSubmitting && files.length > 0) {
      const selectedFile = files[0];
      setFileName(selectedFile.name);
      setFile(selectedFile);
    }
  };

  const onFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      handleFileInput(event.target.files);
    }
    event.target.value = "";
  };

  const onUploadButtonClick = () => {
    if (!isSubmitting) {
      fileInputRef.current?.click();
      fireEvent("upload_button_clicked", {});
    }
  };

  async function onChunkSizeChange(value: string) {
    try {
      let parsedValue = parseInt(value);

      if (isNaN(parsedValue)) {
        return;
      }

      if (parsedValue < 1) {
        parsedValue = 1;
      }

      if (parsedValue > 99999) {
        parsedValue = 99999;
      }

      await saveToLocalStorage("chunkSize", parsedValue);
      setChunkSize(parsedValue);
    } catch (error) {
      setChunkSize(DEFAULT_CHUNCK_SIZE);
    }
  }

  async function onOverlapSizeChange(value: string) {
    try {
      let parsedValue = parseInt(value);

      if (isNaN(parsedValue)) {
        return;
      }

      if (parsedValue < 1) {
        parsedValue = 1;
      }

      if (parsedValue > 99999) {
        parsedValue = 99999;
      }

      await saveToLocalStorage("overlapSize", parsedValue);
      setOverlapSize(parsedValue);
    } catch (error) {
      setOverlapSize(DEFAULT_OVERLAP_SIZE);
    }
  }

  useEffect(() => {
    isStopRequestedRef.current = isStopRequested;
    if (isStopRequested) {
      setIsSubmitting(false);
      setFile(null);
      setFileName("");
    }
  }, [isStopRequested]);

  useEffect(() => {
    if (file) {
      handleSubmission(file);
    }
  }, [file]);

  useEffect(() => {
    getSettingsFromLocalStorage();
  }, []);

  useEffect(() => {
    if (chunkSize < 1) {
      setChunkSize(DEFAULT_CHUNCK_SIZE);
    }
  }, [chunkSize]);

  useEffect(() => {
    if (error) {
      const metrics = {
        file_type: file?.type || "",
        file_name: fileName,
      };

      fireEvent("file_upload_failed", {
        error_message: error,
        ...metrics,
      });
    }
  }, [error]);

  return {
    file,
    fileName,
    isSubmitting,
    onFileChange,
    onUploadButtonClick,
    fileInputRef,
    currentPart,
    totalParts,
    chunkSize,
    onChunkSizeChange,
    basePrompt,
    singleFilePrompt,
    multipleFilesPrompt,
    lastPartPrompt,
    setSingleFilePrompt,
    setMultipleFilesPrompt,
    setLastPartPrompt,
    setBasePrompt,
    updateLocalStorageSettings,
    blacklist,
    ignoreExtensions,
    setIgnoreExtensions,
    setBlacklist,
    updateBlackListAndIgnoreExtensions,
    setIsStopRequested,
    handleFileInput,
    multipleFilesUpPrompt,
    setMultipleFilesUpPrompt,
    overlapSize,
    onOverlapSizeChange,
  };
};

export default useFileUploader;
