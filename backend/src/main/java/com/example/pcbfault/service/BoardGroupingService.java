package com.example.pcbfault.service;

import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Pattern;

@Service
public class BoardGroupingService {

    public Map<String, List<String>> groupAndSortBoards(List<String> rawBoards) {
        Map<String, List<String>> grouped = new LinkedHashMap<>();
        grouped.put("Intel V2 Boards", new ArrayList<>());
        grouped.put("Intel MB V2 Boards", new ArrayList<>());
        grouped.put("AMD Motherboards", new ArrayList<>());
        grouped.put("NVIDIA GPUs", new ArrayList<>());
        grouped.put("Other/Misc", new ArrayList<>());

        Pattern intelV2Pattern = Pattern.compile("^INTEL-V2-BRD-\\d+$");
        Pattern intelMbV2Pattern = Pattern.compile("^INTEL-MB-V2(-\\d+)?$");
        Pattern amdPattern = Pattern.compile("^AMD-AM5.*$");
        Pattern nvPattern = Pattern.compile("^NV-RTX.*$");

        for (String board : rawBoards) {
            if (intelV2Pattern.matcher(board).matches()) {
                grouped.get("Intel V2 Boards").add(board);
            } else if (intelMbV2Pattern.matcher(board).matches()) {
                grouped.get("Intel MB V2 Boards").add(board);
            } else if (amdPattern.matcher(board).matches()) {
                grouped.get("AMD Motherboards").add(board);
            } else if (nvPattern.matcher(board).matches()) {
                grouped.get("NVIDIA GPUs").add(board);
            } else {
                grouped.get("Other/Misc").add(board);
            }
        }

        // Clean up empty categories and sort the ones with elements
        Map<String, List<String>> result = new LinkedHashMap<>();
        Comparator<String> alphanumericComparator = new AlphanumericComparator();

        for (Map.Entry<String, List<String>> entry : grouped.entrySet()) {
            if (!entry.getValue().isEmpty()) {
                entry.getValue().sort(alphanumericComparator);
                result.put(entry.getKey(), entry.getValue());
            }
        }

        return result;
    }

    private static class AlphanumericComparator implements Comparator<String> {
        @Override
        public int compare(String s1, String s2) {
            int thisMarker = 0;
            int thatMarker = 0;
            int s1Length = s1.length();
            int s2Length = s2.length();

            while (thisMarker < s1Length && thatMarker < s2Length) {
                String thisChunk = getChunk(s1, s1Length, thisMarker);
                thisMarker += thisChunk.length();

                String thatChunk = getChunk(s2, s2Length, thatMarker);
                thatMarker += thatChunk.length();

                int result = 0;
                if (isDigit(thisChunk.charAt(0)) && isDigit(thatChunk.charAt(0))) {
                    int thisChunkLength = thisChunk.length();
                    result = thisChunkLength - thatChunk.length();
                    if (result == 0) {
                        for (int i = 0; i < thisChunkLength; i++) {
                            result = thisChunk.charAt(i) - thatChunk.charAt(i);
                            if (result != 0) {
                                return result;
                            }
                        }
                    }
                } else {
                    result = thisChunk.compareTo(thatChunk);
                }

                if (result != 0) {
                    return result;
                }
            }

            return s1Length - s2Length;
        }

        private String getChunk(String s, int slength, int marker) {
            StringBuilder chunk = new StringBuilder();
            char c = s.charAt(marker);
            chunk.append(c);
            marker++;
            if (isDigit(c)) {
                while (marker < slength) {
                    c = s.charAt(marker);
                    if (!isDigit(c)) break;
                    chunk.append(c);
                    marker++;
                }
            } else {
                while (marker < slength) {
                    c = s.charAt(marker);
                    if (isDigit(c)) break;
                    chunk.append(c);
                    marker++;
                }
            }
            return chunk.toString();
        }

        private boolean isDigit(char ch) {
            return ch >= '0' && ch <= '9';
        }
    }
}
