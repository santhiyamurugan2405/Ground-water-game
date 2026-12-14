import { getSession, clearSession, getProgress, saveProgress, saveScore } from '../api.js';
import { getLevel, LEVELS } from '../gameData.js';

export function renderGame(route) {
  const user = getSession();

  if (!user) {
    window.location.hash = '/login';
    return '';
  }

  const levelId = Number(route.params.get('levelId'));
  const level = getLevel(levelId);

  if (!level) {
    window.location.hash = '/levels';
    return '';
  }

  window.__pageInit = async () => {

    // Logout
    document.getElementById('btn-logout').addEventListener('click', () => {
      clearSession();
      window.location.hash = '/';
    });

    // Navigation
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.location.hash = btn.dataset.nav;
      });
    });

    // =========================
    // State
    // =========================

    let lessonIndex = 0;
    let levelPoints = 0;
    let answeredCorrect = new Set();
    let completedLessonsByLevel = {};
    let unlockedLevel = 1;
    let totalPoints = 0;

    // =========================
    // Load Progress
    // =========================

    try {
      const progress = await getProgress(user.id);

      if (progress) {
        completedLessonsByLevel =
          progress.completedLessonsByLevel || {};

        unlockedLevel =
          progress.unlockedLevel ?? 1;

        totalPoints =
          progress.totalPoints ?? 0;
      }
    } catch (err) {
      // Proceed with defaults
    }

    // =========================
    // Check Level Lock
    // =========================

    if (levelId > unlockedLevel) {
      document.getElementById('game-root').innerHTML = `
        <div class="game-locked">
          <div class="game-locked-icon">🔒</div>

          <h2>This level is locked!</h2>

          <p>
            Complete the previous level to unlock Level ${levelId}.
          </p>

          <button
            class="btn btn-primary"
            data-nav="/levels"
          >
            Back to World Map
          </button>
        </div>
      `;

      document
        .querySelectorAll('[data-nav]')
        .forEach((btn) => {
          btn.addEventListener('click', () => {
            window.location.hash = btn.dataset.nav;
          });
        });

      return;
    }

    // Start Lesson
    renderLesson();

    // =========================
    // Render Lesson
    // =========================

    function renderLesson() {

      const lesson = level.lessons[lessonIndex];
      const total = level.lessons.length;

      const pct = Math.round(
        (lessonIndex / total) * 100
      );

      // ==========================================
      // VIDEO PATH
      // Level 1 - Lesson 1
      // ==========================================

      const videoSrc =
        levelId === 1 && lessonIndex === 0
          ? '/videos/level1/lesson1.mp4'
          : lesson.video;

      // ==========================================
      // Game UI
      // ==========================================

      document.getElementById('game-root').innerHTML = `

        <!-- ============================= -->
        <!-- GAME HEADER -->
        <!-- ============================= -->

        <div class="game-header">

          <div class="game-header-left">

            <span
              class="game-level-badge"
              style="background:${level.color}"
            >
              ${level.icon}
            </span>

            <div>
              <h2>
                Level ${level.id}: ${level.name}
              </h2>

              <p>
                Lesson ${lessonIndex + 1} of ${total}
              </p>
            </div>

          </div>

          <div class="game-progress">

            <div class="progress-track">

              <div
                class="progress-fill"
                style="width:${pct}%"
              ></div>

            </div>

          </div>

        </div>


        <!-- ============================= -->
        <!-- VIDEO SECTION -->
        <!-- ============================= -->

        <div class="game-stage">

          <div
            class="video-wrap"
            id="video-wrap"
          >

            <video
              id="lesson-video"
              controls
              playsinline
              preload="metadata"
              src="${videoSrc}"
              style="width:100%;height:auto;display:block;"
            >
              Your browser does not support the video tag.
            </video>


            <!-- Video Error Placeholder -->

            <div
              class="video-placeholder"
              id="video-placeholder"
              hidden
            >

              <div class="video-placeholder-icon">
                ${level.icon}
              </div>

              <p>
                Video coming soon —
                ${videoSrc.split('/').pop()}
              </p>

              <p class="video-placeholder-hint">
                Place the MP4 file here to play it.
              </p>

            </div>


            <!-- Loading -->

            <div
              class="video-loading"
              id="video-loading"
            >
              Loading video...
            </div>

          </div>


          <!-- Replay -->

          <button
            class="btn btn-ghost btn-replay"
            id="btn-replay"
          >
            ↺ Replay Video
          </button>

        </div>


        <!-- ============================= -->
        <!-- QUESTION SECTION -->
        <!-- ============================= -->

        <div
          class="question-area"
          id="question-area"
          hidden
        >

          <h3 class="question-text">
            ${lesson.question}
          </h3>


          <div
            class="options"
            id="options"
          >

            ${lesson.options
              .map(
                (opt, i) => `
                  <button
                    class="option-btn"
                    data-idx="${i}"
                  >
                    ${opt}
                  </button>
                `
              )
              .join('')}

          </div>


          <!-- Feedback -->

          <div
            class="feedback"
            id="feedback"
            hidden
          ></div>


          <!-- Points -->

          <div
            class="game-points"
            id="game-points"
          >
            This level: ${levelPoints} points
          </div>


          <!-- Actions -->

          <div
            class="game-actions"
            id="game-actions"
            hidden
          ></div>

        </div>

      `;


      // =========================
      // Video Elements
      // =========================

      const video =
        document.getElementById('lesson-video');

      const placeholder =
        document.getElementById('video-placeholder');

      const loading =
        document.getElementById('video-loading');

      const questionArea =
        document.getElementById('question-area');


      // =========================
      // Question State
      // =========================

      let questionShown = false;


      // =========================
      // Show Question
      // =========================

      function showQuestion() {

        if (questionShown) return;

        questionShown = true;

        loading.hidden = true;

        questionArea.hidden = false;

        questionArea.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }


      // =========================
      // Video Loaded
      // =========================

      video.addEventListener(
        'loadeddata',
        () => {
          loading.hidden = true;
        }
      );


      // =========================
      // Video Can Play
      // =========================

      video.addEventListener(
        'canplay',
        () => {
          loading.hidden = true;
          placeholder.hidden = true;
          video.hidden = false;
        }
      );


      // =========================
      // Video Ended
      // =========================

      video.addEventListener(
        'ended',
        showQuestion
      );


      // =========================
      // Video Error
      // =========================

      video.addEventListener('error', () => {

        loading.hidden = true;

        placeholder.hidden = false;

        video.hidden = false;

        placeholder.innerHTML = `
          <div class="video-placeholder-icon">
            ❌
          </div>

          <p>
            Unable to load the video.
          </p>

          <p class="video-placeholder-hint">
            ${videoSrc}
          </p>
        `;
      });


      // ==========================================
      // IMPORTANT:
      // Force browser to load exact Vite URL
      // ==========================================

      video.src = videoSrc;

      video.load();


      // =========================
      // Replay Video
      // =========================

      document
        .getElementById('btn-replay')
        .addEventListener('click', () => {

          video.hidden = false;

          placeholder.hidden = true;

          questionArea.hidden = true;

          questionShown = false;

          loading.hidden = false;

          video.currentTime = 0;

          video.load();

          video.play().catch(() => {});

        });


      // =========================
      // Answer Buttons
      // =========================

      document
        .querySelectorAll('.option-btn')
        .forEach((btn) => {

          btn.addEventListener(
            'click',
            () => handleAnswer(btn)
          );

        });


      // =========================
      // Handle Answer
      // =========================

      function handleAnswer(btn) {

        const idx =
          Number(btn.dataset.idx);

        const correct =
          idx === lesson.correctAnswer;

        const feedback =
          document.getElementById('feedback');

        const actions =
          document.getElementById('game-actions');


        // Disable all buttons

        document
          .querySelectorAll('.option-btn')
          .forEach((b) => {
            b.disabled = true;
          });


        // =========================
        // Correct Answer
        // =========================

        if (correct) {

          btn.classList.add('correct');


          // Add points only once

          if (!answeredCorrect.has(lessonIndex)) {

            answeredCorrect.add(lessonIndex);

            levelPoints += lesson.points;
          }


          feedback.hidden = false;

          feedback.className =
            'feedback feedback-correct';

          feedback.innerHTML = `
            <span class="feedback-icon">
              🎉
            </span>

            ${lesson.correctMessage}
          `;


          document
            .getElementById('game-points')
            .textContent =
              `This level: ${levelPoints} points`;


          // Check Last Lesson

          const isLast =
            lessonIndex ===
            level.lessons.length - 1;


          actions.hidden = false;


          actions.innerHTML = isLast

            ? `
              <button
                class="btn btn-primary"
                id="btn-finish"
              >
                Finish Level 🏁
              </button>
            `

            : `
              <button
                class="btn btn-primary"
                id="btn-next"
              >
                Next Lesson →
              </button>
            `;


          // =========================
          // Finish Level
          // =========================

          if (isLast) {

            document
              .getElementById('btn-finish')
              .addEventListener(
                'click',
                finishLevel
              );

          }

          // =========================
          // Next Lesson
          // =========================

          else {

            document
              .getElementById('btn-next')
              .addEventListener(
                'click',
                () => {

                  lessonIndex += 1;

                  renderLesson();

                }
              );
          }

        }


        // =========================
        // Wrong Answer
        // =========================

        else {

          btn.classList.add('wrong');

          feedback.hidden = false;

          feedback.className =
            'feedback feedback-wrong';

          feedback.innerHTML = `
            <span class="feedback-icon">
              💧
            </span>

            ${lesson.wrongMessage}
          `;


          // Allow retry

          setTimeout(() => {

            document
              .querySelectorAll('.option-btn')
              .forEach((b) => {

                if (
                  !b.classList.contains('correct')
                ) {
                  b.disabled = false;
                }

              });

          }, 800);
        }
      }


      // =========================
      // Finish Level
      // =========================

      async function finishLevel() {

        // Save completed lessons

        completedLessonsByLevel[level.id] =
          level.lessons.length;


        // Unlock next level

        const newUnlocked =
          Math.max(
            unlockedLevel,
            Math.min(
              level.id + 1,
              LEVELS.length
            )
          );


        // Completed Levels

        const levelsCompleted =
          Object.keys(
            completedLessonsByLevel
          )
            .filter(
              (k) =>
                completedLessonsByLevel[k] ===
                getLevel(k).lessons.length
            )
            .length;


        // Completed Lessons

        const lessonsCompleted =
          Object.values(
            completedLessonsByLevel
          )
            .reduce(
              (a, b) => a + b,
              0
            );


        // Total Points

        totalPoints += levelPoints;


        // =========================
        // Save Progress
        // =========================

        try {

          await saveProgress({

            userId: user.id,

            levelId,

            lessonId:
              level.lessons.length,

            completedLessonsByLevel,

            unlockedLevel:
              newUnlocked,

            levelsCompleted,

            lessonsCompleted,

            totalPoints

          });


          // Save Score

          await saveScore({
            userId: user.id,
            levelId,
            score: levelPoints
          });

        } catch (err) {

          // Still show completion

        }


        showLevelComplete(
          newUnlocked
        );
      }


      // =========================
      // Level Complete
      // =========================

      function showLevelComplete(newUnlocked) {

        const isFinal =
          level.id === LEVELS.length;


        // =========================
        // Final Game Complete
        // =========================

        if (isFinal) {

          document.getElementById(
            'game-root'
          ).innerHTML = `

            <div
              class="level-complete final-complete"
            >

              <div class="complete-burst">
                🎉
              </div>

              <h2>
                AquaQuest Complete! 🎉
              </h2>

              <p class="complete-msg">
                You are now a Water Guardian! 💧🌍
              </p>


              <div class="complete-stats">

                <div>
                  <strong>
                    ${totalPoints}
                  </strong>

                  <span>
                    Total Points
                  </span>
                </div>


                <div>
                  <strong>
                    ${
                      Object.values(
                        completedLessonsByLevel
                      ).reduce(
                        (a, b) => a + b,
                        0
                      )
                    }
                  </strong>

                  <span>
                    Lessons Done
                  </span>
                </div>


                <div>
                  <strong>
                    ${LEVELS.length}
                  </strong>

                  <span>
                    Levels Done
                  </span>
                </div>

              </div>


              <div class="complete-badges">

                ${LEVELS
                  .map(
                    (l) => `
                      <div
                        class="badge-card earned"
                      >

                        <div class="badge-icon">
                          ${l.badgeIcon}
                        </div>

                        <div class="badge-name">
                          ${l.badge}
                        </div>

                      </div>
                    `
                  )
                  .join('')}

              </div>


              <div class="complete-actions">

                <button
                  class="btn btn-primary"
                  id="btn-replay-game"
                >
                  Play Again
                </button>


                <button
                  class="btn btn-secondary"
                  data-nav="/dashboard"
                >
                  View Dashboard
                </button>

              </div>

            </div>
          `;


          // Replay Game

          document
            .getElementById('btn-replay-game')
            .addEventListener(
              'click',
              () => {
                window.location.hash =
                  `/game?levelId=1`;
              }
            );


          // Dashboard Navigation

          document
            .querySelectorAll('[data-nav]')
            .forEach((btn) => {

              btn.addEventListener(
                'click',
                () => {
                  window.location.hash =
                    btn.dataset.nav;
                }
              );

            });


          return;
        }


        // =========================
        // Normal Level Complete
        // =========================

        document.getElementById(
          'game-root'
        ).innerHTML = `

          <div class="level-complete">

            <div class="complete-burst">
              🎉
            </div>

            <h2>
              Level ${level.id} Complete!
            </h2>

            <p class="complete-level-name">
              ${level.name}
            </p>


            <div class="complete-badge-anim">

              <div
                class="badge-card earned big"
              >

                <div class="badge-icon">
                  ${level.badgeIcon}
                </div>

                <div class="badge-name">
                  ${level.badge}
                </div>

                <div class="badge-status">
                  Badge Earned!
                </div>

              </div>

            </div>


            <div class="complete-stats">

              <div>

                <strong>
                  ${levelPoints}
                </strong>

                <span>
                  Points Earned
                </span>

              </div>


              <div>

                <strong>
                  ${level.lessons.length}
                </strong>

                <span>
                  Lessons Done
                </span>

              </div>

            </div>


            <p class="complete-unlock">
              Level ${level.id + 1}
              is now unlocked! 🔓
            </p>


            <div class="complete-actions">

              <button
                class="btn btn-primary"
                id="btn-next-level"
              >
                Next Level →
              </button>


              <button
                class="btn btn-secondary"
                data-nav="/dashboard"
              >
                Dashboard
              </button>

            </div>

          </div>
        `;


        // Next Level

        document
          .getElementById('btn-next-level')
          .addEventListener(
            'click',
            () => {
              window.location.hash =
                `/game?levelId=${level.id + 1}`;
            }
          );


        // Dashboard

        document
          .querySelectorAll('[data-nav]')
          .forEach((btn) => {

            btn.addEventListener(
              'click',
              () => {
                window.location.hash =
                  btn.dataset.nav;
              }
            );

          });

      }

    }

  };


  // =========================
  // Main Game Page
  // =========================

  return `

    <header class="topbar">

      <div
        class="topbar-left"
        data-nav="/dashboard"
      >
        <span class="topbar-logo">
          💧
        </span>

        AquaQuest
      </div>


      <nav class="topbar-nav">

        <button
          class="btn btn-ghost"
          data-nav="/levels"
        >
          World Map
        </button>


        <button
          class="btn btn-ghost"
          data-nav="/dashboard"
        >
          Dashboard
        </button>


        <button
          class="btn btn-secondary"
          id="btn-logout"
        >
          Logout
        </button>

      </nav>

    </header>


    <main class="game-page">

      <div id="game-root"></div>

    </main>

  `;
}