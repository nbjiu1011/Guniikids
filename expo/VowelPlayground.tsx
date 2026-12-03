import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import WebView, { type WebViewMessageEvent } from 'react-native-webview';
import * as Speech from 'expo-speech';
import { vowelHtml } from './vowelHtml';

export type VowelProgress = { learn: number[]; trace: number[]; rounds: number; treasures?: number[] };
type Props = {
  initialProgress?: VowelProgress;
  onProgress?: (progress: VowelProgress) => void;
};
const allowedWords = new Set([
  '이','아','야','어','여','으','오','요','우','유',
  '이불','아기','야구','어깨','여름','으스스','오리','요리','우유','유리',
]);
function progress(value: unknown): VowelProgress | undefined {
  if (!value || typeof value !== 'object') return;
  const v = value as VowelProgress;
  const indexes = (xs: unknown): xs is number[] => Array.isArray(xs) &&
    xs.length <= 10 && xs.every(x => Number.isInteger(x) && x >= 0 && x <= 9);
  if (!indexes(v.learn) || !indexes(v.trace) || !Number.isSafeInteger(v.rounds) || v.rounds < 0) return;
  return { learn: [...new Set(v.learn)], trace: [...new Set(v.trace)], rounds: v.rounds, ...(indexes(v.treasures) ? { treasures: [...new Set(v.treasures)] } : {}) };
}

export function VowelPlayground({ initialProgress, onProgress }: Props) {
  const web = useRef<WebView>(null);
  const generation = useRef(0);
  const [source] = useState(() => {
    const data = JSON.stringify(progress(initialProgress) ?? null);
    return { html: vowelHtml.replace('</head>', '<script>window.GUNII_INITIAL_PROGRESS=' + data + ';</script></head>') };
  });

  useEffect(() => () => { generation.current++; void Speech.stop().catch(() => {}); }, []);

  async function handleMessage(e: WebViewMessageEvent) {
    let message;
    try { message = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (!message || typeof message !== 'object') return;
    if (message.type === 'GUNII_VOWEL_PROGRESS') {
      const result = progress(message);
      if (result) onProgress?.(result);
      return;
    }
    if (message.type === 'GUNII_VOWEL_STOP') {
      generation.current++;
      await Speech.stop().catch(() => {});
      return;
    }
    if (message.type !== 'GUNII_VOWEL_SPEAK' ||
        !allowedWords.has(message.value) || !Number.isSafeInteger(message.id)) return;
    const version = ++generation.current;
    function fail() {
      if (version === generation.current) web.current?.injectJavaScript(
        "window.dispatchEvent(new CustomEvent('gunii-speech-error',{detail:" + message.id + "}));true;"
      );
    }
    try {
      await Speech.stop();
      if (version !== generation.current) return;
      Speech.speak(message.value, { language: 'ko-KR', rate: .79, onError: fail });
    } catch { fail(); }
  }

  return <WebView
    ref={web}
    source={source}
    style={styles.web}
    originWhitelist={['*']}
    onShouldStartLoadWithRequest={r => r.url === 'about:blank'}
    onMessage={handleMessage}
    bounces={false}
    overScrollMode="never"
    allowsLinkPreview={false}
  />;
}
const styles = StyleSheet.create({ web: { flex: 1, backgroundColor: '#ebf6ed' } });
