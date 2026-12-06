/**
 * 안드로이드 푸시를 화면 위 팝업(헤드업)으로 띄우기 위한 알림 채널.
 *
 * 안드로이드 8+는 알림의 팝업 여부를 채널 중요도로 정한다. 채널을 만들지 않으면 FCM이
 * 중요도 '보통'인 기본 채널(fcm_fallback_notification_channel)을 써서 상단바에만 쌓인다.
 *
 * - 앱이 시작될 때(MainApplication.onCreate) 중요도 HIGH 채널을 만든다.
 * - FCM이 기본으로 이 채널을 쓰게 하는 설정은 firebase.json의
 *   messaging_android_notification_channel_id가 맡는다 (@react-native-firebase/messaging).
 * - 서버가 FCM AndroidNotification.channelId로 같은 id를 보내도 된다.
 *
 * 채널은 한 번 만들면 중요도를 앱에서 바꿀 수 없다 (안드로이드 제한). 바꾸려면 id를 새로 정한다.
 */
const { withMainApplication } = require('expo/config-plugins');

const CHANNEL_ID = 'discpedia_default';
const CHANNEL_NAME = 'DiscPedia 알림';
const CHANNEL_DESCRIPTION = '신보 · 예약판매 · 시세 · 리뷰 좋아요 알림';
const MARKER = '// discpedia: heads-up notification channel';

const IMPORTS = [
  'import android.app.NotificationChannel',
  'import android.app.NotificationManager',
  'import android.os.Build',
];

const createChannelCode = `
    ${MARKER}
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = NotificationChannel(
        "${CHANNEL_ID}",
        "${CHANNEL_NAME}",
        NotificationManager.IMPORTANCE_HIGH,
      )
      channel.description = "${CHANNEL_DESCRIPTION}"
      getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
    }
`;

const withHeadsUpNotificationChannel = (config) =>
  withMainApplication(config, (mod) => {
    if (mod.modResults.language !== 'kt') {
      throw new Error('withHeadsUpNotificationChannel: MainApplication.kt(Kotlin)만 지원합니다.');
    }
    let contents = mod.modResults.contents;
    if (contents.includes(MARKER)) return mod;

    const missingImports = IMPORTS.filter((line) => !contents.includes(line));
    if (missingImports.length > 0) {
      contents = contents.replace(/^(package [^\n]+\n)/, `$1\n${missingImports.join('\n')}\n`);
    }

    const anchor = 'super.onCreate()';
    if (!contents.includes(anchor)) {
      throw new Error(
        'withHeadsUpNotificationChannel: MainApplication.onCreate를 찾지 못했습니다.',
      );
    }
    contents = contents.replace(anchor, `${anchor}\n${createChannelCode}`);

    mod.modResults.contents = contents;
    return mod;
  });

module.exports = withHeadsUpNotificationChannel;
