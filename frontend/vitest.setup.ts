import { LANGUAGES } from "@/lib/locale";
import { loadCopy } from "@/utils/translations";

// Both languages' copy, as the build has it (src/entry-server.tsx): the
// suite reads pages, heads and feeds in either.
await Promise.all(LANGUAGES.map(loadCopy));
