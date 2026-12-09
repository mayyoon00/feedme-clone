# 다운로드 직후 blob URL 해제

- 위치: features/convert/result-card.tsx download()
- 증상 가능성: a.click() 직후 revokeObjectURL을 불러 일부 브라우저에서 다운로드가 취소될 수 있음 (Chrome에서는 정상 동작 확인)
- 제안: setTimeout으로 해제를 늦춘다
