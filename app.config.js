/**
 * app.json을 그대로 쓰고 Firebase 설정 파일 경로만 정한다.
 *
 * 저장소가 공개라서 google-services.json·GoogleService-Info.plist는 커밋하지 않는다(.gitignore).
 * - EAS 빌드: 파일 타입 EAS 환경 변수(GOOGLE_SERVICES_JSON, GOOGLE_SERVICE_INFO_PLIST)가 파일 경로를 준다.
 * - 로컬 빌드: 프로젝트 루트에 둔 파일을 쓴다.
 */
module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
  },
  ios: {
    ...config.ios,
    googleServicesFile: process.env.GOOGLE_SERVICE_INFO_PLIST ?? './GoogleService-Info.plist',
  },
});
