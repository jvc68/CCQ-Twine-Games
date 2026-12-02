setup.zombieDist = 20000
setup.zombieAmount = 100
setup.ogZombieAmount = 100
setup.multi = 1
setup.gameOver = false
setup.currentStepGoal = 10
setup.actualDistance = 0
setup.exposedExtras = []
setup.currentFinalExtra = 0
setup.mode = "easy"
setup.totalWalked = 0

// Sends messages from Twine to Flutter.
setup.sendFlutterMessage = function (type, extraData = {}) {
	console.log("Twine is sending message to Flutter:", type);

	if (window.FlutterBridge &&
		typeof window.FlutterBridge.postMessage === "function") {

		window.FlutterBridge.postMessage(JSON.stringify({
			type: type,
			...extraData
		}));

		console.log("FlutterBridge message sent successfully.");

	} else {
		console.error("FlutterBridge is NOT available!");
	}
}

// Sends the current zombie distance to Flutter for storage.
setup.saveZombieDistance = function () {
	setup.sendFlutterMessage("SAVE_ZOMBIE_DISTANCE", {
		distance: Math.trunc(setup.zombieDist)
	});
}

// Receives the saved distance from Flutter.
setup.setZombieDistance = function (distance) {
	setup.zombieDist = distance;

	console.log("Zombie Chase: Restored distance =", distance);

	console.log("Zombie Chase: Starting Game")

	setup.beginChase();
}

setup.getZombieDistance = function (distance) {
	setup.zombieDist = distance;
	setup.zombieDistText = document.getElementById("zombieDist");
	setup.zombieDistText.textContent = `The zombies are ${Math.trunc(setup.zombieDist)} steps away!`
	setup.updateTotalDistance()
	console.log("FROM GET ZOMBIE Zombie Chase: Restored distance =", distance);

	console.log("Zombie Chase: Starting Game")
}

setup.setMode = function setMode(mode) {
	setup.mode = mode
	setup.multi = 1
	setup.currentFinalExtra = 0;
	setup.exposedExtras = []
	setup.actualDistance = 0
	setup.totalWalked = 0
	for (let [key, value] of Object.entries(window.GameData.extras)) {
		value.requiredSteps = value.ogRequiredSteps
	}
}

/*This is exclusively a dev function for enabling the game to still be tested on a computer */
setup.DEVplayInComputer = function DEVplayInComputer() {
	if (window.FlutterBridge &&
		typeof window.FlutterBridge.postMessage === "function") {

		return;

	} else {
		setup.beginChase();
	}
}

setup.reset = function reset() {

	setup.stopChase();

	setup.zombieAmount = 100;
	setup.ogZombieAmount = 100
	setup.gameOver = false;
	setup.actualDistance = 0

	setup.multi = 1;
	setup.currentFinalExtra = 0;
	setup.totalWalked = 0
	setup.exposedExtras = []

	for (let [key, value] of Object.entries(window.GameData.extras)) {
		value.requiredSteps = value.ogRequiredSteps
	}
}

setup.decZombieDist = function decZombieDist(amount) {
	setup.zombieDist += amount
	if (setup.zombieAmount > 0 && setup.zombieDist > 0) {
		setup.zombieDistText.textContent = `The zombies are ${Math.trunc(setup.zombieDist)} steps away!`
	} else {
		setup.stopChase()
	}
	setup.checkWinLoss()
	setup.updateTotalDistance()
	setup.saveZombieDistance();

}

setup.incZombieDist = function incZombieDist(amount) {
	let inGameSteps = amount * setup.multi

	setup.actualDistance += amount
	setup.zombieDist += inGameSteps;
	setup.totalWalked += inGameSteps;

	setup.yourDistText.textContent = `You've Walked ${Math.trunc(setup.totalWalked)} steps!`
	if (setup.zombieAmount > 0 && setup.zombieDist > 0) {
		setup.zombieDistText.textContent = `The zombies are ${Math.trunc(setup.zombieDist)} steps away!`
	} else {
		setup.stopChase()
	}

	setup.redeem(inGameSteps)
	setup.checkWinLoss()
	setup.updateTotalDistance()
	setup.saveZombieDistance();
}

// Stops the zombie timer and Flutter step tracking.
setup.stopChase = function stopChase() {
	clearInterval(setup.intervalId);
	SimpleAudio.select("music").fadeOut(2.5);
	setup.sendFlutterMessage("STOP_STEP_TRACKING");
}


setup.checkWinLoss = function checkWinLoss() {
	const btn = document.getElementById("returnButton");
	const videoPlayer = document.getElementById('video');
	const videoSource = document.getElementById('videoSrc');

	if (setup.gameOver == true) {
		return;
	}

	// Player wins when all zombies are eliminated.
	if (setup.zombieAmount <= 0) {
		setup.swapVideo(videoPlayer, videoSource, "../../img/exercise/zombies06.webm")
		setup.zombieDist = 20000
		setup.saveZombieDistance();
		setup.zombieDistText.textContent = "All the zombies are Gone!";
		setup.zombieCntText.textContent = "There are 0 zombies left...";

		setup.stopChase();

		setup.gameOver = true;
		btn.disabled = true;
		SimpleAudio.select("music").fadeOut(2.5);

		setTimeout(function () {
			SimpleAudio.select("music").stop();
			Engine.play("You Win");
		}, 3000);

	}

	// Player loses when the zombies catch them.
	else if (setup.zombieDist <= 0) {
		setup.zombieDist = 20000
		setup.saveZombieDistance();
		setup.zombieDistText.textContent = "The zombies caught you...";
		setup.zombieCntText.textContent = "";

		setup.stopChase();

		setup.gameOver = true;
		btn.disabled = true;
		SimpleAudio.select("music").fadeOut(2.5);

		setTimeout(function () {
			SimpleAudio.select("music").stop();
			Engine.play("You Lose");
		}, 3000);

	}
}

setup.audio = true
setup.musicVol = 0.5
setup.sfxVol = 0.2

setup.muteAudio = function muteAudio() {
	let muteButton = document.getElementById("muteButton");
	if (!setup.audio) {
		muteButton.textContent = "🔊"
		setup.audio = true
		SimpleAudio.select("music").volume(setup.musicVol).loop(true).play();
	} else {
		muteButton.textContent = "🔇"
		setup.audio = false
		SimpleAudio.select("music").volume(0.0).loop(true).play();
	}
}

setup.startZombieAmbience = async function startZombieAmbience() {
	const delay = ms => new Promise(res => setTimeout(res, ms));
	SimpleAudio.select("music").volume(setup.musicVol).loop(true).play();
	let randomTime1 = 2
	let randomTime2 = 25
	let randomTime3 = 40

	let randomAudio = Math.floor(Math.random() * 10) + 1;
	randomAudio = 1

	while (State.passage == "Chase") {
		if (randomTime1 <= 0) {
			let newAudio = SimpleAudio.tracks.get(`zombieSnarl${randomAudio}`);
			if (setup.audio) { newAudio.clone().volume(setup.sfxVol).play(); }
			randomAudio = Math.floor(Math.random() * 10) + 1;
			randomTime1 = Math.floor(Math.random() * (30 - 10 + 1)) + 10;
		}
		if (randomTime2 <= 0) {
			let newAudio = SimpleAudio.tracks.get(`zombieSnarl${randomAudio}`);
			if (setup.audio) { newAudio.clone().volume(setup.sfxVol).play(); }
			randomAudio = Math.floor(Math.random() * 10) + 1;
			randomTime2 = Math.floor(Math.random() * (60 - 30 + 1)) + 30;
		}
		if (randomTime3 <= 0) {
			let newAudio = SimpleAudio.tracks.get(`zombieSnarl${randomAudio}`);
			if (setup.audio) { newAudio.clone().volume(setup.sfxVol).play(); }
			randomAudio = Math.floor(Math.random() * 10) + 1;
			randomTime3 = Math.floor(Math.random() * (70 - 40 + 1)) + 40;
		}
		await delay(1000);
		randomTime1 -= 1
		randomTime2 -= 1
		randomTime3 -= 1
	}

}

// Requests the saved distance before starting the game.
setup.startChase = function startChase() {
	setup.updateTotalDistance()
	console.log("Zombie Chase: Requesting saved distance from Flutter.");

	setup.zombieDistText = document.getElementById("zombieDist");
	setup.yourDistText = document.getElementById("yourDist");
	setup.zombieCntText = document.getElementById("zombieCnt");
	setup.multiText = document.getElementById("multi");

	setup.sendFlutterMessage("LOAD_ZOMBIE_DISTANCE");
}

setup.beginChase = function beginChase() {
	setup.startZombieAmbience()
	setup.zombieDistText = document.getElementById("zombieDist")
	setup.zombieCntText = document.getElementById("zombieCnt")
	setup.multiText = document.getElementById("multi")

	setup.decZombieDist(0)


	setup.zombieCntText.textContent = `There are ${setup.zombieAmount} zombies left...`
	setup.multiText.textContent = setup.multi

	// Tell Flutter that the chase has started.
	setup.sendFlutterMessage("START_STEP_TRACKING");

	/*
	This sets the zombies speed to just above the average walking, jogging, and running pace
	These were set above the average as the game gives double steps per step after walking 800 steps, which 
	so to outpace the zombies you only need to be going half their speed after roughly 8 minutes of walking.
	*/
	switch (setup.mode) {
		case "easy":
			/*This sets zombie speed to 102 steps per minute */
			setup.zombieAmount = 100
			setup.ogZombieAmount = 100
			setup.intervalId = setInterval(setup.decZombieDist, 1000, -1.7);
			break;
		case "med":
			/*This sets zombie speed to 150 steps per minute */
			setup.zombieAmount = 140
			setup.ogZombieAmount = 140
			setup.intervalId = setInterval(setup.decZombieDist, 1000, -2.5);
			break;
		case "hard":
			setup.zombieAmount = 200
			setup.ogZombieAmount = 200
			setup.multi = 1000
			/*This sets zombie speed to 192 steps per minute */
			setup.intervalId = setInterval(setup.decZombieDist, 1000, -3.2);
			break;
		case "impossible":
			setup.zombieAmount = 200
			setup.ogZombieAmount = 200
			/*This sets zombie speed to 192 steps per minute */
			setup.intervalId = setInterval(setup.decZombieDist, 200, -1000);
			break;
		default:
			console.error(`${setup.mode} is not a mode`)
	}

	setup.multiText.textContent = setup.multi
	setup.zombieCntText.textContent = `There are ${setup.zombieAmount} zombies left...`
	let container = document.getElementById("extras");
	container.replaceChildren();

	for (let i = 0; i < 3; i++) {
		setup.createExtra(container)
	}

}

setup.createExtra = function createExtra(container) {
	if (setup.currentFinalExtra >= Object.keys(window.GameData.extras).length) {
		let newDiv = document.createElement('div');
		newDiv.classList.add("extra");

		let newTask = document.createElement('span')
		newTask.textContent = `No New Extras!`;

		newDiv.appendChild(newTask);
		container.appendChild(newDiv);
		return
	}
	let i = setup.currentFinalExtra
	let allKeys = Object.keys(window.GameData.extras)
	let currentExtra = window.GameData.extras[allKeys[i]]
	setup.exposedExtras.push([allKeys[i], currentExtra])

	let newDiv = document.createElement('div');
	newDiv.classList.add("extra");
	newDiv.id = allKeys[setup.currentFinalExtra]

	let newTask = document.createElement('span')
	newTask.textContent = `${allKeys[i]}`;

	newDiv.appendChild(newTask);

	let newButton = document.createElement('div');
	newButton.classList.add("progress-container");
	newButton.id = "notRedeemed";

	let fillElement = document.createElement('div');
	fillElement.classList.add("progress-fill");
	fillElement.style.width = "0%";

	let labelText = '';
	switch (currentExtra.type) {
		case "killZombies":
			labelText = `${currentExtra.reward} Zombies`;
			break;
		case "multi":
			labelText = `+${currentExtra.reward} Step Power`;
			break;
	}

	let textElement = document.createElement('span');
	textElement.classList.add("progress-text");
	textElement.textContent = labelText;

	// Assemble progress bar structure
	newButton.appendChild(fillElement);
	newButton.appendChild(textElement);

	setup.currentFinalExtra += 1;
	newDiv.appendChild(newButton);
	container.appendChild(newDiv);
	setup.updateExtraProgress();
};

setup.swapVideo = function swapVideo(videoPlayer, videoSource, newSrc) {
	videoPlayer.pause();
	videoSource.setAttribute('src', newSrc);
	videoPlayer.load();
	videoPlayer.play();
}

setup.redeem = function redeem(stepsWalked) {
	const videoPlayer = document.getElementById('video');
	const videoSource = document.getElementById('videoSrc');

	if (setup.gameOver) {
		return;
	}

	let spotsToDelete = []

	for (let [key, value] of Object.entries(window.GameData.extras)) {
		if (value.requiredSteps >= 0) {
			value.requiredSteps -= stepsWalked
		}
	}

	for (let item of setup.exposedExtras) {
		if (item[1].requiredSteps <= 0) {
			let container = document.getElementById("extras");

			switch (item[1].type) {
				case "killZombies":
					setup.zombieAmount += item[1].reward
					if (setup.zombieAmount > 0) {
						setup.zombieCntText.textContent = `There are ${setup.zombieAmount} zombies left...`
					}

					let percentOfZombiesLeft = Math.trunc(setup.zombieAmount / setup.ogZombieAmount * 100)
					let currentVideo = videoSource.src
					let newVideo = videoSource.src

					if (percentOfZombiesLeft <= 86 && percentOfZombiesLeft > 72) {
						newVideo = "../../img/exercise/zombies56.webm"
					} else if (percentOfZombiesLeft <= 72 && percentOfZombiesLeft > 58) {
						newVideo = "../../img/exercise/zombies46.webm"
					} else if (percentOfZombiesLeft <= 58 && percentOfZombiesLeft > 44) {
						newVideo = "../../img/exercise/zombies36.webm"
					} else if (percentOfZombiesLeft <= 44 && percentOfZombiesLeft > 30) {
						newVideo = "../../img/exercise/zombies26.webm"
					}
					else if (percentOfZombiesLeft <= 30 && percentOfZombiesLeft > 16) {
						newVideo = "../../img/exercise/zombies16.webm"
					} else if (percentOfZombiesLeft <= 0) {
						newVideo = "../../img/exercise/zombies06.webm"
					}

					if (newVideo != currentVideo) {
						setup.swapVideo(videoPlayer, videoSource, newVideo)
					}
					break;

				case "multi":
					setup.multi += item[1].reward
					setup.multiText.textContent = setup.multi
					break;
			}

			let theExtra = document.getElementById(item[0])
			if (theExtra == null) { return; }
			theExtra.classList.add('fade-out');

			setTimeout(() => {
				theExtra.remove()
				setup.createExtra(container)
			}, 1200);

			let index = setup.exposedExtras.indexOf(item)
			spotsToDelete.push(index)
		}
	}

	spotsToDelete.sort((a, b) => b - a);

	for (let spot of spotsToDelete) {
		setup.exposedExtras.splice(spot, 1);
	}

	setup.checkWinLoss()
	setup.updateExtraProgress();
}

setup.updateExtraProgress = function updateExtraProgress() {

	if (setup.gameOver) {
		return;
	}

	for (let item of setup.exposedExtras) {
		let extraElement = document.getElementById(item[0])
		if (extraElement == null) { return; }
		let fill = extraElement.querySelector('.progress-fill');
		if (!fill) return;
		let stepsCompleted = item[1].ogRequiredSteps - item[1].requiredSteps;
		let percent = Math.min(
			Math.max(
				(stepsCompleted / item[1].ogRequiredSteps) * 100,
				0
			),
			100
		);
		fill.style.width = percent + '%';
	}

};

setup.updateTotalDistance = function updateTotalDistance() {
	let bar = document.getElementById("bar")
	let fill = bar.querySelector('.progress-fill');
	if (!fill) return;
	let stepsCompleted = 20000 - setup.zombieDist;
	let percent = 0
	if (setup.gameOver) {
		percent = 100
	} else {
		percent = Math.min(Math.max((stepsCompleted / 20000) * 100, 0));
	}

	fill.style.width = percent + '%';

}


/*
Useful later:
	newButton.addEventListener('click', () => setup.respond(name, newButton));
*/