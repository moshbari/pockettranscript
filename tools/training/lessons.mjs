// One entry per training video. s(picture, kind, title, what to do, what you see next, [help]) ; kind: tap | move | wait | first | again | done ; picture 'set/name' (kit2.mjs) or a name in the lesson's own set ; copy = text the Copy button gives
const s = (img, kind, title, say, next, help = [], android = '', copy = '', tag = '') => ({ img, kind, title, say, next, help, android, copy, tag });
const noPaste = (box) => [['I don’t see it above the keys', `Press the <b>${box}</b> box and hold your finger there for a second. Then tap <b>Paste</b>.`], ['It asks if the app may paste', 'Tap <b>Allow Paste</b>.']];
const cards = [['My iPhone has a round Home button', 'Press the Home button two times quickly. Then tap the card.'], ['I can’t see the card', 'Slide the cards sideways until you see it.']];
// The same start for every training that begins with a video
const video = [
  s('video/yt1', 'tap', 'Tap Share', 'Open YouTube and find a short video you like. On the right side, tap the <b>arrow</b>. Under it you see the word <b>Share</b>.', 'A white box slides up from the bottom.', [['It is a long video, not a Short', 'The <b>Share</b> button is under the video, next to the thumbs up.'], ['My video is on Facebook, Instagram or TikTok', 'That works too. Tap the arrow there, then look for <b>More</b> or <b>Share to…</b>']]),
  s('video/yt2', 'tap', 'Tap More', 'Look at the row of round buttons. <b>Slide the row to the left</b> until you see <b>More</b>. It has three dots. Tap it.', 'Your phone’s own share box opens.'),
  s('video/yt3', 'tap', 'Tap Get Transcript', 'Look at the row of app pictures. Tap the black one called <b>Get Transcript</b>.', 'Get Transcript opens on top of the video.', [['I can’t see Get Transcript', 'Slide the row of app pictures to the left, to the very end. Tap <b>More</b>. Find <b>Get Transcript</b> in the list and tap it. To keep it at the front, tap <b>Edit</b> first, then the green <b>+</b> next to Get Transcript.'], ['It says I need to sign in', 'Open the Get Transcript app, sign in once, then start again from the video.']]),
];
const pencil = s('comment/gptold', 'tap', 'Tap the pencil', 'Do you see an old chat? Tap the <b>square with a pencil</b> at the top right. It gives you a clean page.', 'An empty chat.', [['My page is already empty', 'Good. Skip this one. Go to the next picture.']]);
const goFb = s('video/home', 'tap', 'Open Facebook', 'Slide your finger up from the very bottom of the screen to get to your <b>Home screen</b>. Then tap <b>Facebook</b>.', 'Facebook opens.', [['I can’t find Facebook', 'On the Home screen, slide down in the middle. Write <b>Facebook</b> in the box and tap it.']]);
const savePic = (set) => s(`${set}/save`, 'tap', 'Save the picture', 'At the top, tap the <b>arrow that points down</b>.', 'It says your image is saved. It is in your Photos now.', [['It asks to add to my photos', 'Tap <b>Allow</b>.'], ['I don’t see that arrow', 'Tap <b>Share</b>, then <b>Save Image</b>.']]);
export const LESSONS = [{
  id: 'comment', short: 'A helpful comment', sub: 'Under someone else’s post', h: 'Write a helpful comment under someone else’s post',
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
  head: 'Three things that make it work', after: ['<b>Be a friend, not a seller.</b> No links, no “message me”. They can block you for that.', '<b>Pick busy posts.</b> Lots of likes and comments in the last few hours means lots of people will see yours.', '<b>Do another one.</b> The second time feels much easier.'],
}, {
  id: 'thread', short: 'A thread post', sub: 'One video becomes a post with 6 comments', h: 'Turn a video into a Facebook thread post',
  intro: 'A thread is one short post, with the rest of the story in the comments. You don’t show your face and you don’t write it yourself.',
  facts: ['No camera', 'iPhone, with Android notes', 'Adding a picture is optional'],
  video: 'https://www.tella.tv/video/vid_cmwucwp90000002l0e38v87ua/embed', watch: 'https://www.tella.tv/video/vid_cmwucwp90000002l0e38v87ua', vtitle: '3 minutes 38 seconds to post a thread post',
  need: ['The <b>YouTube</b> app', 'The <b>Get Transcript</b> app, signed in. <a href="/#download">Get it free</a>', 'The <b>ChatGPT</b> app, signed in. The free one is fine', 'The <b>Facebook</b> app, signed in'],
  parts: [
    { t: 'Send the video to Get Transcript', steps: [...video, s('video/getting', 'wait', 'Wait for the words', 'The app is writing down what the video says. You don’t need to tap anything. Most short videos take less than a minute.', 'You see how many words it found.', [['It stays on 98% for a long time', 'Wait a little more. Long videos take longer. If it says <b>That didn’t work</b>, tap <b>Try again</b>.']])] },
    { t: 'Let ChatGPT write the thread', steps: [
      s('video/done', 'move', 'Slide up to Ask', 'The words are ready. Slide up until you see the word <b>Ask</b> with a list under it.', 'A list with yellow stars.', [['I see “Write a thread post” first', 'That one writes it inside the app, one free each day. You can use it. This training uses the list with the stars, the same as the video.']]),
      s('thread/ask', 'tap', 'Tap Thread post (Facebook, English)', 'Check that <b>ChatGPT</b> is picked. Then tap <b>Thread post (Facebook, English)</b>. Read the name before you tap.', 'Everything is copied for you, and ChatGPT opens.', [['I want it in Bangla', 'Tap <b>Thread post (Facebook, Bangla)</b>. It is lower in the same list. All the other steps are the same.']]),
      pencil, s('video/paste', 'tap', 'Paste it', 'Tap the box that says <b>Ask ChatGPT</b> so the keyboard comes up. Just above the keys you see <b>Paste from Get Transcript</b>. Tap it.', 'The box fills up with words. That is right.', noPaste('Ask ChatGPT')),
      s('video/send', 'tap', 'Tap the blue arrow', 'Tap the round <b>blue arrow</b>. That sends it.', 'ChatGPT starts to write.'),
      s('thread/wait', 'wait', 'Wait until it stops writing', 'While it writes, you see a small <b>white square</b> in the blue circle at the bottom. When the square goes away, ChatGPT is done.', 'A post, and then comments with numbers: 1/6, 2/6, 3/6…', [['I only see the end of the answer', 'Slide down with your finger until you see <b>FACEBOOK THREAD</b> and <b>MAIN POST</b>.'], ['I have 5, 7 or 8 comments, not 6', 'That is fine. The last number tells you how many you have.']]),
      s('thread/copymain', 'tap', 'Copy the main post', 'Read it first. AI can be wrong. Happy with it? Find <b>MAIN POST</b>. Tap the <b>two small squares</b> at the top right of that box.', 'The squares turn into a tick ✓. It is copied.'),
    ] },
    { t: 'Post the main post', steps: [
      goFb, s('thread/mind', 'tap', 'Tap What’s on your mind?', 'At the top of Facebook, tap <b>What’s on your mind?</b>', 'An empty post opens.'),
      s('thread/pastemain', 'tap', 'Paste the main post', 'Just above the keys you see your post, with <b>Paste from ChatGPT</b>. Tap it.', 'Your post is in the box.', noPaste('What’s on your mind?')),
      s('thread/next', 'tap', 'Tap Next', 'Look at the top right corner. Tap <b>Next</b>.', 'A page called Post settings.', [['Mine says Post, not Next', 'Some accounts skip a page. Tap <b>Post</b> and go past the next picture.']]),
      s('thread/settings', 'tap', 'Tap Post', 'You don’t need to change anything here. Tap the blue <b>Post</b> button at the top right.', 'Facebook takes you back to your feed.'),
      s('thread/posting', 'wait', 'Wait for Posting… to go away', 'Your post looks pale while Facebook sends it. Wait until it looks normal.', 'Your post, with a speech bubble under it.'),
      s('thread/open', 'tap', 'Tap the speech bubble', 'Under your own post, tap the <b>speech bubble</b>.', 'Your post opens, with a box to write a comment.', [['I can’t find my post', 'Tap your own picture at the top left of Facebook. Your new post is the first one there.']]),
    ] },
    { t: 'Add the comments, one by one', steps: [
      s('thread/togpt', 'move', 'Go back to ChatGPT', 'Slide your finger up from the very bottom of the screen and <b>stop in the middle</b>. Your open apps show as cards. Tap the <b>ChatGPT</b> card.', 'You are back at your thread.', cards),
      s('thread/copy1', 'tap', 'Copy comment 1/6', 'Find <b>COMMENT 1/6</b>. Tap the <b>two small squares</b> at the top right of that box.', 'The squares turn into a tick ✓.'),
      s('thread/tofb', 'move', 'Go back to Facebook', 'Same as before. Slide up from the very bottom, <b>stop in the middle</b>, and tap the <b>Facebook</b> card.', 'You are back on your post.'),
      s('thread/paste1', 'tap', 'Paste comment 1/6', 'Tap the <b>Comment as…</b> box. Then tap <b>Paste from ChatGPT</b>, just above the keys.', 'The comment is in the box. It starts with 1/6.', noPaste('Comment as…')),
      s('thread/send1', 'tap', 'Tap the blue arrow', 'Tap the <b>blue arrow</b> next to your comment.', 'Your first comment is up.'),
      s('thread/copy2', 'again', 'Do the same with 2/6, 3/6 and the rest', 'Go to ChatGPT. Copy the next box. Go to Facebook. Paste it. Tap the blue arrow. Do this until the <b>last box</b>. It has your invitation in it, so don’t leave it out.', 'Every comment starts with its number.', [['I forgot which one is next', 'Look at your comments on Facebook. The biggest number is the last one you did. Copy the one after it.'], ['Facebook shows them in a strange order', 'Facebook does that. This is why each comment starts with a number. People can still follow it.']]),
      s('thread/posted', 'done', 'Your thread is up', 'You can stop here. A thread works without a picture too. Want to add one? Carry on.', ''),
    ] },
    { t: 'Add a picture, if you want', steps: [
      s('thread/pic', 'tap', 'Tap the picture in ChatGPT', 'Go back to ChatGPT and slide all the way up to the end of the answer. ChatGPT made a picture for you. Tap it.', 'The picture opens on a black page.', [['There is no picture', 'Find the box called <b>IMAGE PROMPT</b> and tap copy. Tap <b>Ask ChatGPT</b>, paste it, and tap the blue arrow. Then wait for the picture.']]),
      savePic('thread'),
      s('thread/dots', 'tap', 'Tap the three dots', 'Go back to your post on Facebook. Slide down to the top of it. Tap the <b>three dots</b> at the top right.', 'A list opens from the bottom.'),
      s('thread/edit', 'tap', 'Tap Edit post', 'Tap <b>Edit post</b> in the list.', 'Your post opens so you can change it.'),
      s('thread/photo', 'tap', 'Tap Photo/video', 'Tap <b>Photo/video</b> at the bottom.', 'Your photos open.', [['I see small pictures in a row, not a list', 'Tap the green one with a mountain. That is Photo/video.'], ['Facebook asks to see my photos', 'Tap <b>Allow Full Access</b>. If not, Facebook can’t find your picture.']]),
      s('thread/roll', 'tap', 'Tap your picture', 'Your new picture is the first one. Tap it.', 'A small number 1 shows on it.'),
      s('thread/rolldone', 'tap', 'Tap Done', 'Tap <b>Done</b> at the top right.', 'You see your post with the picture.'),
      s('thread/savepost', 'tap', 'Tap Save', 'Tap <b>Save</b> at the top right.', 'Facebook says Saving…'),
      s('thread/final', 'done', 'Done. Your thread has a picture', 'Your post, your picture and all your comments are up.', ''),
    ] },
  ],
  head: 'Three things that make it work', after: ['<b>Keep the numbers.</b> 1/6, 2/6, 3/6. They show people what to read next.', '<b>Do all the comments in one go.</b> People start to read right away. Don’t leave the story half told.', '<b>Answer people.</b> When someone comments or sends you a message, write back.'],
}, {
  id: 'post', short: 'A Facebook post', sub: 'One video becomes a story with a picture', h: 'Turn a video into a Facebook post with a picture',
  intro: 'ChatGPT writes a story from the video, checks its own work, and gives you a better one at the end. You add a picture and post it.',
  facts: ['No camera', 'iPhone, with Android notes', 'With a picture'],
  video: 'https://www.youtube-nocookie.com/embed/B7X54kDCWac?rel=0&playsinline=1', watch: 'https://www.youtube.com/shorts/B7X54kDCWac', vtitle: 'Turn a video into a faceless Facebook text post', tall: true,
  note: '<b>The app is newer than this video.</b> In the video, ChatGPT gives three stories. Now it gives one draft, a score, and then the <b>final story</b>. The list in the app is in a new order too. The pictures below show how it is today.',
  need: ['The <b>YouTube</b> app', 'The <b>Get Transcript</b> app, signed in. <a href="/#download">Get it free</a>', 'The <b>ChatGPT</b> app, signed in. The free one is fine', 'The <b>Facebook</b> app, signed in'],
  parts: [
    { t: 'Send the video to Get Transcript', steps: [...video, s('video/getting', 'wait', 'Wait for the words', 'The app is writing down what the video says. You don’t need to tap anything. Most short videos take less than a minute.', 'You see how many words it found.', [['It says “That didn’t work”', 'Tap <b>Try again</b>. If it happens twice, try another video.']])] },
    { t: 'Let ChatGPT write the story', steps: [
      s('video/done', 'move', 'Slide up to Ask', 'The words are ready. Slide up until you see the word <b>Ask</b> with a list under it.', 'A list with yellow stars.'),
      s('post/ask', 'tap', 'Tap FB post + check + story (English)', 'Check that <b>ChatGPT</b> is picked. Then tap <b>FB post + check + story (English)</b>. It is the first one with a star.', 'Everything is copied for you, and ChatGPT opens.', [['I want it in Bangla', 'Tap <b>FB post + check + story (Bangla)</b>. It is lower in the same list. All the other steps are the same.']]),
      pencil, s('video/paste', 'tap', 'Paste it', 'Tap the box that says <b>Ask ChatGPT</b> so the keyboard comes up. Just above the keys you see <b>Paste from Get Transcript</b>. Tap it.', 'The box fills up with words. That is right.', noPaste('Ask ChatGPT')),
      s('video/send', 'tap', 'Tap the blue arrow', 'Tap the round <b>blue arrow</b>. That sends it.', 'ChatGPT starts to write.'),
      s('post/wait', 'move', 'Wait, then slide up to the end', 'First comes a draft, then a score. Don’t use those. Slide up to the very end, to <b>✅ FINAL STORY (copy this one)</b>.', 'The finished story, in its own box.', [['There is no FINAL STORY', 'ChatGPT stopped too early. Write <b>carry on</b> in the box and tap the blue arrow.']]),
    ] },
    { t: 'Make a picture', steps: [
      s('post/imgpaste', 'tap', 'Ask for a picture', 'Tap the blue button here to copy my words. Go to ChatGPT, tap the <b>Ask ChatGPT</b> box, and paste them in the <b>same chat</b>.', 'My words are in the box.', noPaste('Ask ChatGPT').concat([['I’m reading this on another phone or a computer', 'Just write it in the box yourself: <b>Make a picture for this Facebook post.</b> Short words are fine.']]), '', 'Create a high CTR YouTube thumbnail quality image for the final story above, but the size is for a Facebook page post, 4:5 portrait. Use natural spoken language for any words on it, only a few big words. Avoid adding any CTA.'),
      s('post/imgsend', 'tap', 'Tap the blue arrow', 'Tap the round <b>blue arrow</b>. Then wait. A picture can take a minute or two.', 'Your picture.', [['It says I’ve made too many pictures', 'The free ChatGPT gives you a few each day. Come back later, or post the story without a picture.']]),
      s('post/pic', 'tap', 'Tap the picture', 'Look at it well. Are the words right? Then tap the picture.', 'The picture opens on a black page.', [['I don’t like it', 'Tell ChatGPT what to change, like you talk to a friend. For example: <b>Make another one. Keep it simple.</b>']]),
      savePic('post'),
      s('post/copy', 'tap', 'Copy the final story', 'Tap the <b>✕</b> to close the picture. Slide down until you are back at <b>✅ FINAL STORY</b>. Read it. Then tap the <b>two small squares</b> at the top right of the box.', 'The squares turn into a tick ✓. It is copied.', [['Why do I copy it now, and not before?', 'Your phone keeps only the last thing you copied. So the story comes last, right before you paste it.']]),
    ] },
    { t: 'Post it on Facebook', steps: [
      goFb, s('post/mind', 'tap', 'Tap the small picture', 'At the top, next to <b>What’s on your mind?</b>, tap the <b>small picture</b> on the right.', 'Your photos open.', [['Facebook asks to see my photos', 'Tap <b>Allow Full Access</b>. If not, Facebook can’t find your picture.']]),
      s('post/pick', 'tap', 'Tap your picture', 'Your new picture is the first one. Tap it.', 'A small number 1 shows on it.'),
      s('post/picknext', 'tap', 'Tap Next', 'Tap <b>Next</b> at the top right.', 'A post with your picture in it.'),
      s('post/paste', 'tap', 'Paste your story', 'Tap <b>What’s on your mind?</b> Just above the keys you see your story, with <b>Paste from ChatGPT</b>. Tap it.', 'Your story is in the post.', noPaste('What’s on your mind?')),
      s('post/next', 'tap', 'Tap Next', 'Tap <b>Next</b> at the top right.', 'A page called Post settings.', [['Mine says Post, not Next', 'Some accounts skip a page. Tap <b>Post</b> and you are done.']]),
      s('post/popup', 'first', 'Facebook may ask about an event', 'Sometimes this box comes up. You don’t want an event. Tap <b>Publish Original Post</b>.', 'The box goes away.', [['I don’t see this box', 'Good. Go to the next picture.']], '', '', 'Only sometimes'),
      s('post/settings', 'tap', 'Tap Post', 'You don’t need to change anything here. Tap the blue <b>Post</b> button at the top right.', 'Facebook says Uploading post…'),
      s('post/final', 'done', 'Done. Your post is up', 'One video is now your own story, with your own picture.', ''),
    ] },
  ],
  head: 'Three things that make it work', after: ['<b>Read before you post.</b> It has your name on it. Change any word that doesn’t sound like you.', '<b>One post, one story.</b> Don’t paste the draft and the final story together.', '<b>Answer every comment.</b> A short, kind answer is enough.'],
}, {
  id: 'rant', short: 'A RANT video', sub: 'You talk over someone’s video. The app writes your words', h: 'Make a RANT video. The app writes what you say',
  intro: 'You pick a video. The app writes your words and stops the video at the right time. You read them out loud. The app puts it all together.',
  facts: ['You are on camera', 'iPhone, with Android notes', 'No editing'],
  video: 'https://www.tella.tv/video/vid_cmwao26l2008c02mkbik47xi8/embed', watch: 'https://www.tella.tv/video/vid_cmwao26l2008c02mkbik47xi8', vtitle: '5 finger taps to RANT with Get Transcript',
  need: ['The <b>YouTube</b> app. Facebook, Instagram and TikTok videos work too', 'The <b>Get Transcript</b> app, signed in. <a href="/#download">Get it free</a>', 'A <b>quiet room</b>, and light on your face', 'Something to <b>lean your phone on</b>, so your hands are free'],
  parts: [
    { t: 'Pick the video', steps: [...video, s('rant/ready', 'tap', 'Tap Ready-made RANT', 'Look for <b>Or RANT on this video</b>. Tap <b>Ready-made RANT</b>, the button on the right. You don’t have to wait for the words first.', 'Get Transcript opens and gets the video.', [['What is Add to RANT list?', 'It keeps the video for another day. For now, use <b>Ready-made RANT</b>.']])] },
    { t: 'Let the app write your words', steps: [
      s('rant/saving', 'wait', 'Wait for the video', 'The app is getting the video. The next page <b>opens by itself</b>.', 'A page called Ready-made RANT.', [['It is slow', 'You can use another app and come back. It keeps going.']]),
      s('rant/write', 'tap', 'Tap Write my RANTs', 'Pick <b>English</b> or <b>বাংলা</b>. Want it funny? Tap <b>Funny</b>. Not sure? Leave it on <b>Normal</b>. Then tap <b>Write my RANTs</b>.', 'The app starts to write.', [['The video shows fewer buttons', 'The app has more of them now, like <b>9-to-5 Freedom</b>. The blue one is the one you picked.']]),
      s('rant/writing', 'wait', 'Wait. It takes less than a minute', 'The app listens to the video and writes what you will say.', 'Your words, in small boxes.'),
      s('rant/record', 'tap', 'Read them, then tap Record my RANTs', 'Read each box. Want to change one? Tap it. Don’t want one? Tap the <b>red bin</b>. Then tap <b>Record my RANTs</b>.', 'The video, on a black page.', [['I can’t see the button', 'Slide up. It is under the last box, called <b>Ending</b>.'], ['I want to record later', 'Tap <b>Close</b>. Your words are kept in <b>My RANTs</b>, in the RANT tab.']]),
    ] },
    { t: 'Record yourself', steps: [
      s('rant/camera', 'first', 'Tap Allow', 'Your phone asks about the camera. Tap <b>Allow</b>. The app needs it to film you.', 'A second question comes.', [['I tapped Don’t Allow', 'Open your phone’s <b>Settings</b>, find <b>Get Transcript</b>, and turn on <b>Camera</b> and <b>Microphone</b>.'], ['I don’t see this question', 'Good. You answered it before. Go to the next picture.']], 'Tap <b>While using the app</b>.'),
      s('rant/mic', 'first', 'Tap Allow again', 'Now it asks about the microphone. Tap <b>Allow</b>. The app needs it to hear you.', 'The questions go away.', [], 'Tap <b>While using the app</b>.'),
      s('rant/play', 'tap', 'Tap Play video', 'Put your phone where the camera can see your face. Then tap the green <b>Play video</b> button.', 'The video plays. You see yourself in a small box.'),
      s('rant/watch', 'wait', 'Watch the video. Don’t tap', 'Just watch, like you watch any video. The camera films your face. The video <b>stops by itself</b> when it is your turn.', 'Your words, in big letters.', [['What is the green sign at the top?', 'It tells you when your next turn comes. <b>Script 1 of 3 at 0:14</b> means the first one comes at 14 seconds.']]),
      s('rant/script', 'tap', 'Tap Record, reading the script', 'The video has stopped and your words are here. Take a breath. Tap the red button, <b>Record, reading the script</b>.', 'A red line around the page. The app is recording.', [['The letters are too small', 'Move the <b>white dot</b> above the red button to the right.']]),
      s('rant/talk', 'tap', 'Read out loud, then tap Stop', 'Read your words. They move up <b>as you talk</b>. Stopping to breathe is fine. The app can cut the long pauses. At the end, tap <b>Stop</b>.', 'You see and hear what you just recorded.', [['I made a mistake', 'Don’t stop. Tap the orange button, <b>Oops, say it again</b>. Then say that line again.']]),
      s('rant/keep', 'tap', 'Tap Keep', 'Happy with it? Tap the green <b>Keep</b> button.', 'The video goes on by itself.', [['I want to do it again', 'Tap <b>Redo</b>.']]),
      s('rant/script2', 'again', 'Do the same each time it stops', 'The video plays, then stops at your next turn. Tap <b>Record</b>, read, tap <b>Stop</b>, tap <b>Keep</b>. The last one comes when the video ends.', 'The words: RANT finished.', [['I have to stop now', 'Tap the <b>✕</b> at the top left. Your work is saved. Open the RANT tab later and carry on.']]),
      s('rant/finished', 'tap', 'Tap Review & make the video', 'All your parts are recorded. Tap the green button, <b>Review & make the video</b>.', 'A page called Review.'),
    ] },
    { t: 'Make the video', steps: [
      s('rant/review', 'move', 'Slide up to the end', 'There is a lot here: your selfie box, blur, clips. You <b>don’t have to touch any of it</b>. Slide all the way up to the end.', 'A blue button: Make my RANT.', [['I want to move my little box', 'Tap <b>Change my selfie box</b>. You can move it, make it bigger or make it a circle.']]),
      s('rant/make', 'tap', 'Tap Make my RANT', 'Check that <b>Captions</b> has the language you spoke. Then tap <b>Make my RANT</b>.', 'It starts to upload your recordings.'),
      s('rant/making', 'wait', 'Wait for your video', 'First it says <b>Uploading your recordings</b>. Keep the app open for that part. When it says <b>Making your RANT</b>, you can close it and come back.', 'Your finished video.'),
      s('rant/copy', 'tap', 'Tap Copy post', 'Your video is ready. It goes to your <b>Photos</b>. Under it, the app wrote a Facebook post to go with it. Tap <b>Copy post</b>.', 'The button says Copied!', [['The post is not there yet', 'Wait a few seconds. It is written after the video.'], ['The video is not in my Photos', 'Tap <b>Save to Photos</b> under the post.']]),
      s('rant/done', 'done', 'Done. Your RANT is ready', 'Now put it on Facebook: tap the small picture next to <b>What’s on your mind?</b>, pick your video, and paste the post. The pictures for that part are in <a href="#post-17">A Facebook post</a>.', ''),
    ] },
  ],
  head: 'Three things that make it work', after: ['<b>Look at the camera.</b> The words are near the top of the screen, so your eyes stay close to it.', '<b>Read it once first.</b> Read it out loud one time before you record. It sounds more like you.', '<b>Talk like you talk to a friend.</b> Small mistakes are fine. People like real people.'],
}];

// The same Android note wherever the same step comes up.
const pasteNote = 'The words show at the top of your keyboard. If not, press the box, hold for a second, and tap <b>Paste</b>.', cardNote = 'Slide up from the bottom and hold, or tap the <b>square button</b> or the <b>three lines</b> at the bottom. Then tap the card.';
const DROID = { 'video/paste': pasteNote, 'thread/pastemain': pasteNote, 'thread/paste1': pasteNote, 'post/imgpaste': pasteNote, 'post/paste': pasteNote, 'thread/togpt': cardNote, 'thread/tofb': cardNote, 'video/yt3': 'If you don’t see it, tap <b>More</b> at the end of the row and look for <b>Get Transcript</b>.' };
for (const L of LESSONS) for (const p of L.parts) for (const x of p.steps) x.android ||= DROID[x.img] || '';
