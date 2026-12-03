# Guniikids · 구니의 모음 놀이터

7살 아이가 모음 **ㅣ ㅏ ㅑ ㅓ ㅕ ㅡ ㅗ ㅛ ㅜ ㅠ**를 듣고, 찾고, 손가락으로 따라 쓰는 프로젝트입니다. 오답만 복습할 수 있고 진행 기록은 브라우저에 저장합니다. 로그인, 광고, 마이크가 필요 없습니다.

## 웹 실행

파일 미리보기가 아닌 브라우저에서 실행하세요.

```bash
python3 -m http.server 8000
```

이후 `http://localhost:8000`을 엽니다. 아이폰에서 사용하려면 이 정적 사이트를 HTTPS로 호스팅하세요.

## 기존 Expo 앱에 붙이기

1. 기존 Expo 프로젝트에서 `npx expo install react-native-webview expo-speech`를 실행합니다.
2. `expo/` 안의 두 TypeScript 파일을 같은 폴더에 복사하고 `VowelPlayground`를 화면으로 사용합니다. HTML에 MP3 20개가 함께 들어 있습니다.
3. 아이별 진행도를 관리하려면 `initialProgress`와 `onProgress`를 기존 프로필 저장소에 연결합니다. 프로필이 바뀔 때 컴포넌트의 `key`도 바꾸세요.
4. 콘텐츠나 음원을 바꾼 뒤에는 `node tools/sync-expo.cjs`로 내장 HTML을 다시 생성합니다.

브라우저에서 고정 음원 20개, 퀴즈와 따라 쓰기 재생을 확인했습니다. Expo 실기기 실행은 별도 확인이 필요합니다.

음원 출처: [Supertone Supertonic 3](https://huggingface.co/Supertone/supertonic-3)로 생성한 한국어 합성 음원입니다.
