import React from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

interface HighlightedTextProps {
  text: string;
  query: string;
  style?: StyleProp<TextStyle>;
  highlightColor: string;
  highlightBgColor: string;
  numberOfLines?: number;
}

export function HighlightedText({
  text,
  query,
  style,
  highlightColor,
  highlightBgColor,
  numberOfLines,
}: HighlightedTextProps) {
  const needle = query.trim();
  if (!needle) {
    return (
      <Text style={style} numberOfLines={numberOfLines}>
        {text}
      </Text>
    );
  }

  const lowerText = text.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  const idx = lowerText.indexOf(lowerNeedle);

  if (idx === -1) {
    return (
      <Text style={style} numberOfLines={numberOfLines}>
        {text}
      </Text>
    );
  }

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + needle.length);
  const after = text.slice(idx + needle.length);

  return (
    <Text style={style} numberOfLines={numberOfLines}>
      {before}
      <Text
        style={{
          color: highlightColor,
          backgroundColor: highlightBgColor,
          fontWeight: '800',
        }}>
        {match}
      </Text>
      {after}
    </Text>
  );
}
