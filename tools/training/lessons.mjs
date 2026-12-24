// One entry per training video. s(picture, kind, title, what to do, what you see next, [help]) ; kind: tap | move | wait | first
const s = (img, kind, title, say, next, help = [], android = '') => ({ img, kind, title, say, next, help, android });
export const LESSONS = [{
  id: 'comment', short: 'A comment that gets you traffic', h: 'Write a helpful comment under someone else’s post',
  intro: 'Someone else’s post already has the crowd. A useful comment under it puts you in front of that crowd.',
  facts: ['16 taps', 'iPhone, with Android notes', 'Go as slowly as you like'],
  video: 'https://www.tella.tv/video/vid_cmwuatt86009s08le6mvg6shm/embed', watch: 'https://www.tella.tv/video/vid_cmwuatt86009s08le6mvg6shm', vtitle: 'Get comment traffic with 16 finger taps in 1 minute 12 seconds',
  need: ['The <b>Facebook</b> app, signed in', 'The <b>Get Transcript</b> app, signed in. <a href="/#download">Get it free</a>', 'The <b>ChatGPT</b> app, signed in. The free one is fine'],
  parts: [
    { t: 'Send the post to Get Transcript', steps: [
      s('fbpage', 'tap', 'Tap the speech bubble', 'Open Facebook. Find a post you like. Under the post, tap the <b>speech bubble</b>.', 'The post opens, with its comments under it.'),
      s('share1', 'tap', 'Tap the arrow', 'Look under the post, next to the speech bubble. Tap the <b>arrow</b>. That is Share.', 'A white box slides up from the bottom.'),
      s('share2', 'tap', 'Tap More', 'Look at the row of round buttons at the bottom. Tap <b>More</b>. It has three dots.', 'Your phone’s own share box opens.', [['I can’t see More', 'Slide the row of round buttons to the left with your finger. More is further along. Its place in the row can be different on your phone.']]),
      s('share3', 'tap', 'Tap Get Transcript', 'Look at the row of app pictures. Tap the black one called <b>Get Transcript</b>.', 'Get Transcript opens on top of Facebook.', [['I can’t see Get Transcript', 'Slide the row of app pictures to the left, to the very end. Tap <b>More</b>. Find <b>Get Transcript</b> in the list and tap it. To keep it at the front, tap <b>Edit</b> first, then the green <b>+</b> next to Get Transcript.']]),
    ] },
    { t: 'Record the post', steps: [
      s('record', 'tap', 'Tap Record this post', 'Tap the big blue button, <b>Record this post</b>.', 'The Get Transcript app opens.', [['I see small pictures of my screenshots instead', 'You took screenshots a moment ago, so the app is offering those. Tap <b>Not these? Record this post</b>.'], ['It says I need to sign in', 'Open the Get Transcript app, sign in once, then start again from the post.']]),
      s('allow', 'first', 'Tap Allow', 'Your phone may ask about notifications. Tap <b>Allow</b>. You need this message later, at tap 9.', 'The question goes away. It won’t ask again.', [['I don’t see this question', 'Good. You answered it before. Go to the next picture.']]),
      s('start', 'tap', 'Tap Start Sharing', 'Tap <b>Start Sharing</b>. It only records your screen so the app can read the post. Nobody is watching you.', 'It counts 3, 2, 1. Then the recording is on.', [['Mine says Start Broadcast', 'That is the same button with an older name. Tap <b>Start Broadcast</b>.']], 'Tap <b>Start</b>. If it asks, pick <b>A single app</b> and then Facebook, or pick the entire screen.'),
      s('back1', 'move', 'Go back to Facebook', 'Slide your finger up from the very bottom of the screen and <b>stop in the middle</b>. Your open apps show as cards. Tap the <b>Facebook</b> card.', 'You are back on the post. The time at the top left is red. That means it is recording.', [['My iPhone has a round Home button', 'Press the Home button two times quickly. Then tap the Facebook card.'], ['I can’t see the Facebook card', 'Slide the cards sideways until you see it.']], 'You go back to the post by yourself. Go to the next picture.'),
      s('scroll', 'move', 'Slide up, slowly', 'Put your finger on the post and slide it up. Then again. Read all the way down through the post and the comments. <b>Slow is good.</b>', 'You reach the end of the comments you want.'),
      s('red', 'tap', 'Tap the red time', 'Look at the <b>top left corner</b>. Tap the red time.', 'A small box asks if you want to stop.', [], 'Slide down from the top of the screen to see your notifications. Tap <b>Stop</b>. Then go to tap 9.'),
      s('stop', 'tap', 'Tap Stop', 'Tap the blue <b>Stop</b> button.', 'The time is not red any more. A message drops down from the top.'),
      s('note', 'tap', 'Tap “Post recorded”', 'A message comes down at the top: <b>Post recorded</b>. Tap it.', 'Get Transcript opens and starts to work.', [['The message went away', 'No problem. Just open the <b>Get Transcript</b> app yourself. Your recording is waiting there.']]),
      s('reading', 'wait', 'Wait. Don’t tap anything', 'The app is reading the post for you. First it says <b>Making the pages</b>, then <b>Reading the post</b>. Let it go to the end.', 'You see how many words it found.', [['It says “That didn’t work”', 'Tap <b>Try again</b>. If it happens twice, record the post again from tap 1.']]),
    ] },
    { t: 'Let ChatGPT write it', steps: [
      s('done', 'move', 'Slide up a little', 'The post is read. Slide up until you see the word <b>Ask</b> with a list under it.', 'A list with yellow stars.', [['The video shows a blue Comment Coach button', 'That button is only on Mosh’s own phone. You don’t need it. Use the list with the stars.']]),
      s('ask', 'tap', 'Tap Comment on this post', 'Check that <b>ChatGPT</b> is picked. Then tap the first one in the list: <b>Comment on this post</b>.', 'Everything is copied for you, and ChatGPT opens.', [['I see “Comment on this video” too', 'Don’t use that one here. For a written post, always tap <b>Comment on this post</b>.']]),
      s('gptold', 'tap', 'Tap the pencil', 'Do you see an old chat? Tap the <b>square with a pencil</b> at the top right. It gives you a clean page.', 'An empty chat.', [['My page is already empty', 'Good. Skip this one. Go to the next picture.']]),
      s('gptpaste', 'tap', 'Paste it', 'Tap the box that says <b>Ask ChatGPT</b> so the keyboard comes up. Just above the keys you see <b>Paste from Get Transcript</b>. Tap it.', 'The box fills up with words. That is right.', [['I don’t see it above the keys', 'Press the <b>Ask ChatGPT</b> box and hold your finger there for a second. Then tap <b>Paste</b>.'], ['It asks if ChatGPT may paste', 'Tap <b>Allow Paste</b>.']]),
      s('gptsend', 'tap', 'Tap the blue arrow', 'Tap the round <b>blue arrow</b>. That sends it.', 'ChatGPT starts to write.'),
      s('gptwait', 'move', 'Wait, then slide up', 'Let ChatGPT finish. Then slide up until you see <b>3. My Ready-to-Post Comment</b>.', 'Your comment, in its own box.', [['It says SKIP THIS POST', 'ChatGPT thinks you have nothing useful to add there. That is good advice. Pick another post and start again.']]),
      s('gptcopy', 'tap', 'Read it, then tap copy', 'Read your comment first. AI can be wrong. Happy with it? Tap the <b>two small squares</b> at the top right of the box.', 'The squares turn into a tick ✓. It is copied.'),
    ] },
    { t: 'Post your comment', steps: [
      s('back2', 'move', 'Go back to Facebook', 'Same as before. Slide up from the very bottom, <b>stop in the middle</b>, and tap the <b>Facebook</b> card.', 'You are back on the post.', [['I lost the post', 'Go back to ChatGPT. Right above your comment there is a <b>blue link</b>. Tap it and the post opens again.']]),
      s('fbpaste', 'tap', 'Paste your comment', 'Tap the <b>Comment as…</b> box. Just above the keys you see your comment, with <b>Paste from ChatGPT</b>. Tap it.', 'Your comment is in the box.', [['I don’t see it above the keys', 'Press the comment box and hold your finger there for a second. Then tap <b>Paste</b>.']]),
      s('fbsend', 'tap', 'Tap the blue arrow', 'Tap the <b>blue arrow</b> next to your comment.', 'Facebook posts it.'),
      s('posted', 'done', 'Done. Your comment is up', 'People who read this post now see you being helpful. Some will tap your name to find out who you are.', ''),
    ] },
  ],
  after: ['<b>Be a friend, not a seller.</b> No links, no “message me”. They can block you for that.', '<b>Pick busy posts.</b> Lots of likes and comments in the last few hours means lots of people will see yours.', '<b>Do another one.</b> The second time feels much easier.'],
}];
