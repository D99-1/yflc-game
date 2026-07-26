import { a as require_react, o as __toESM, t as require_jsx_runtime } from "../index.js";
//#region components/GameCanvas.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function GameCanvas() {
	const mountRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		let game = null;
		let cancelled = false;
		async function boot() {
			const Phaser = await import("./phaser.esm-DayQQVrJ.js");
			if (cancelled || !mountRef.current) return;
			class TownScene extends Phaser.Scene {
				constructor() {
					super("town");
					this.locationObjects = [];
					this.nearbyId = null;
					this.destination = null;
				}
				preload() {
					this.load.tilemapTiledJSON("town-map", "/maps/town.tmj");
				}
				create() {
					const map = this.make.tilemap({ key: "town-map" });
					this.cameras.main.setBackgroundColor("#7f9b67");
					const terrain = this.add.graphics();
					for (let y = 0; y < 24; y += 1) for (let x = 0; x < 40; x += 1) {
						const tint = (x + y) % 3 === 0 ? 8560234 : 7967585;
						terrain.fillStyle(tint, 1);
						terrain.fillRect(x * 16, y * 16, 16, 16);
						if ((x * 11 + y * 7) % 17 === 0) {
							terrain.fillStyle(6718036, 1);
							terrain.fillRect(x * 16 + 3, y * 16 + 5, 2, 2);
						}
					}
					terrain.fillStyle(14272411, 1);
					terrain.fillRect(0, 164, 640, 64);
					terrain.fillRect(280, 0, 64, 384);
					terrain.fillStyle(12693122, 1);
					terrain.fillRect(0, 190, 640, 4);
					terrain.fillRect(310, 0, 4, 384);
					terrain.fillStyle(7575456, 1);
					terrain.fillRect(470, 270, 170, 114);
					terrain.fillStyle(6193804, 1);
					terrain.fillRect(470, 276, 170, 4);
					const locationLayer = map.getObjectLayer("Locations");
					const palette = {
						apartment: [12940628, 9322802],
						supermarket: [14795099, 5534809],
						bank: [15260865, 4091261],
						workplace: [9279648, 4805726],
						shopping: [12948073, 7687741],
						university: [12169678, 6116479],
						cafe: [15256997, 8083779]
					};
					locationLayer?.objects.forEach((object) => {
						const id = object.name.toLowerCase();
						const name = object.properties?.find((property) => property.name === "label")?.value ?? object.name;
						const x = object.x ?? 0;
						const y = object.y ?? 0;
						const width = object.width ?? 80;
						const height = object.height ?? 56;
						const [wall, roof] = palette[id] ?? [13944488, 5331792];
						this.locationObjects.push({
							id,
							name,
							x,
							y,
							width,
							height
						});
						this.drawBuilding(x, y, width, height, wall, roof, id, name);
					});
					this.drawTrees();
					this.drawPlayerTexture();
					this.player = this.physics.add.sprite(312, 248, "vector-player");
					this.player.setDepth(20);
					this.player.setCollideWorldBounds(true);
					this.player.body.setSize(10, 9).setOffset(3, 9);
					this.cursors = this.input.keyboard.createCursorKeys();
					this.keys = this.input.keyboard.addKeys("W,A,S,D,E");
					this.input.keyboard.on("keydown-E", () => this.openNearby());
					this.input.on("pointerdown", (pointer) => {
						const point = pointer.positionToCamera(this.cameras.main);
						this.destination = new Phaser.Math.Vector2(point.x, point.y);
					});
					this.moveHandler = ((event) => {
						const [dx, dy] = {
							up: [0, -22],
							down: [0, 22],
							left: [-22, 0],
							right: [22, 0]
						}[event.detail] ?? [0, 0];
						this.player.setPosition(Phaser.Math.Clamp(this.player.x + dx, 8, 632), Phaser.Math.Clamp(this.player.y + dy, 8, 376));
						this.checkNearby();
					});
					this.interactHandler = (() => this.openNearby());
					window.addEventListener("vector-move", this.moveHandler);
					window.addEventListener("vector-interact", this.interactHandler);
					this.checkNearby();
					this.cameras.main.fadeIn(350, 22, 25, 35);
				}
				drawBuilding(x, y, width, height, wall, roof, id, name) {
					const g = this.add.graphics();
					g.setDepth(5);
					g.fillStyle(2700077, .38);
					g.fillRect(x + 5, y + 7, width, height);
					g.fillStyle(wall, 1);
					g.fillRect(x, y + 13, width, height - 13);
					g.fillStyle(roof, 1);
					g.fillRect(x - 4, y + 5, width + 8, 16);
					g.fillStyle(1778212, 1);
					g.fillRect(x - 4, y + 5, width + 8, 4);
					g.fillRect(x + width / 2 - 6, y + height - 16, 12, 16);
					g.fillStyle(15784349, 1);
					g.fillRect(x + 10, y + 28, 13, 10);
					g.fillRect(x + width - 23, y + 28, 13, 10);
					g.lineStyle(2, 1778212, 1);
					g.strokeRect(x + 10, y + 28, 13, 10);
					g.strokeRect(x + width - 23, y + 28, 13, 10);
					if (id === "supermarket") {
						g.fillStyle(15327943, 1);
						for (let stripe = 0; stripe < 5; stripe += 1) g.fillRect(x + stripe * 18, y + 18, 9, 6);
					}
					if (id === "bank" || id === "university") {
						g.fillStyle(15195847, 1);
						for (let column = 0; column < 4; column += 1) g.fillRect(x + 12 + column * 17, y + 22, 5, height - 25);
					}
					if (id === "workplace") {
						g.fillStyle(3884106, 1);
						g.fillRect(x + width - 21, y - 15, 12, 25);
						g.fillStyle(14273201, 1);
						g.fillRect(x + width - 17, y - 22, 6, 5);
					}
					const label = this.add.text(x + width / 2, y - 7, name.toUpperCase(), {
						fontFamily: "Menlo, monospace",
						fontSize: "9px",
						fontStyle: "bold",
						color: "#fff8df",
						backgroundColor: "#161923",
						padding: {
							x: 4,
							y: 2
						},
						resolution: 2
					}).setOrigin(.5).setDepth(9);
					label.setInteractive({ useHandCursor: true });
					label.on("pointerdown", () => {
						window.dispatchEvent(new CustomEvent("vector-open-location", { detail: {
							id,
							name
						} }));
					});
				}
				drawTrees() {
					[
						[28, 28],
						[72, 41],
						[235, 33],
						[380, 34],
						[602, 38],
						[34, 292],
						[128, 330],
						[260, 311],
						[428, 302],
						[445, 350],
						[522, 248],
						[592, 245]
					].forEach(([x, y]) => {
						const g = this.add.graphics().setDepth(7);
						g.fillStyle(2506037, .35);
						g.fillRect(x + 4, y + 8, 17, 17);
						g.fillStyle(3233090, 1);
						g.fillRect(x, y + 3, 20, 14);
						g.fillStyle(4746317, 1);
						g.fillRect(x + 4, y, 12, 20);
						g.fillStyle(7308371, 1);
						g.fillRect(x + 6, y + 3, 5, 5);
						g.fillStyle(6638130, 1);
						g.fillRect(x + 8, y + 18, 4, 9);
					});
				}
				drawPlayerTexture() {
					const g = this.make.graphics({
						x: 0,
						y: 0
					});
					g.fillStyle(1448227, 1);
					g.fillRect(4, 0, 8, 3);
					g.fillRect(2, 3, 12, 7);
					g.fillStyle(13933170, 1);
					g.fillRect(4, 4, 8, 6);
					g.fillStyle(1448227, 1);
					g.fillRect(5, 6, 2, 2);
					g.fillRect(10, 6, 2, 2);
					g.fillStyle(12933948, 1);
					g.fillRect(3, 10, 11, 6);
					g.fillStyle(15919311, 1);
					g.fillRect(1, 11, 3, 5);
					g.fillRect(13, 11, 3, 5);
					g.fillStyle(2506037, 1);
					g.fillRect(4, 16, 4, 3);
					g.fillRect(10, 16, 4, 3);
					g.generateTexture("vector-player", 16, 19);
					g.destroy();
				}
				openNearby() {
					const nearby = this.locationObjects.find((location) => location.id === this.nearbyId);
					if (!nearby) return;
					window.dispatchEvent(new CustomEvent("vector-open-location", { detail: {
						id: nearby.id,
						name: nearby.name
					} }));
				}
				checkNearby() {
					let closest;
					let closestDistance = Number.POSITIVE_INFINITY;
					for (const location of this.locationObjects) {
						const cx = location.x + location.width / 2;
						const cy = location.y + location.height / 2;
						const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, cx, cy);
						if (distance < closestDistance && distance < 88) {
							closest = location;
							closestDistance = distance;
						}
					}
					const detail = closest ? {
						id: closest.id,
						name: closest.name
					} : null;
					if (detail?.id !== this.nearbyId) {
						this.nearbyId = detail?.id ?? null;
						window.dispatchEvent(new CustomEvent("vector-nearby", { detail }));
					}
				}
				update() {
					const speed = 112;
					let vx = 0;
					let vy = 0;
					if (this.cursors.left.isDown || this.keys.A.isDown) vx = -speed;
					if (this.cursors.right.isDown || this.keys.D.isDown) vx = speed;
					if (this.cursors.up.isDown || this.keys.W.isDown) vy = -speed;
					if (this.cursors.down.isDown || this.keys.S.isDown) vy = speed;
					if (vx || vy) {
						this.destination = null;
						const normal = new Phaser.Math.Vector2(vx, vy).normalize().scale(speed);
						this.player.setVelocity(normal.x, normal.y);
					} else if (this.destination) if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.destination.x, this.destination.y) < 5) {
						this.destination = null;
						this.player.setVelocity(0);
					} else this.physics.moveToObject(this.player, this.destination, speed);
					else this.player.setVelocity(0);
					this.player.setFlipX(this.player.body.velocity.x < 0);
					if (this.player.body.velocity.lengthSq() > 0) this.player.y += Math.sin(this.time.now / 85) * .07;
					this.checkNearby();
				}
				shutdown() {
					if (this.moveHandler) window.removeEventListener("vector-move", this.moveHandler);
					if (this.interactHandler) window.removeEventListener("vector-interact", this.interactHandler);
				}
			}
			game = new Phaser.Game({
				type: Phaser.AUTO,
				width: 640,
				height: 384,
				parent: mountRef.current,
				pixelArt: true,
				roundPixels: true,
				transparent: false,
				physics: {
					default: "arcade",
					arcade: { debug: false }
				},
				scale: {
					mode: Phaser.Scale.FIT,
					autoCenter: Phaser.Scale.CENTER_BOTH
				},
				scene: TownScene
			});
		}
		boot();
		return () => {
			cancelled = true;
			game?.destroy(true);
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: mountRef,
		className: "game-canvas",
		"aria-label": "VECTOR town map"
	});
}
//#endregion
//#region game-data/game-rules.ts
var MONEY_TYPES = {
	planner: {
		name: "Planner",
		verb: "maps it",
		short: "You like giving money a job before life gives it one.",
		description: "Planners reduce uncertainty with budgets, meal plans, and deliberate debt repayments.",
		watchout: "A perfect plan can become brittle when real life changes.",
		colour: "#3c6e80"
	},
	protector: {
		name: "Protector",
		verb: "guards it",
		short: "You value buffers, low risk, and knowing the floor is covered.",
		description: "Protectors preserve savings and prefer choices that make the next surprise less dangerous.",
		watchout: "Too much caution can mean missing useful investments or joy now.",
		colour: "#5f7f56"
	},
	builder: {
		name: "Builder",
		verb: "grows it",
		short: "You will spend energy or money now to create more options later.",
		description: "Builders prioritise work, skills, equipment, and future earning capacity.",
		watchout: "Growth can cost health, time, and relationships if it never stops.",
		colour: "#c55b3c"
	},
	balancer: {
		name: "Balancer",
		verb: "lives it",
		short: "You treat wellbeing and relationships as part of the financial plan.",
		description: "Balancers spend to protect energy, connection, and a life they can sustain.",
		watchout: "Small comforts can quietly crowd out longer-term goals.",
		colour: "#a65b7a"
	},
	improviser: {
		name: "Improviser",
		verb: "adapts it",
		short: "You stay flexible and solve the problem that is directly in front of you.",
		description: "Improvisers use liquidity, borrowing, and creative workarounds to keep moving.",
		watchout: "Short-term flexibility can become expensive when costs stack up.",
		colour: "#d0933c"
	}
};
var FOCUSES = [
	{
		id: "safety",
		title: "Protect the floor",
		body: "Start by separating a little money from everyday spending.",
		benefit: "$35 moves to savings",
		moneyType: "protector"
	},
	{
		id: "income",
		title: "Push the income",
		body: "Trade more capacity for a better payday this week.",
		benefit: "Next work shift pays +$35",
		moneyType: "builder"
	},
	{
		id: "capacity",
		title: "Keep some fuel",
		body: "A plan only works if you still have energy to follow it.",
		benefit: "Energy +1 · morale +1",
		moneyType: "balancer"
	}
];
var WEEK_MISSIONS = [
	{
		week: 1,
		chapter: "Cash flow",
		title: "Make Sunday add up",
		brief: "Rent does not care that payday felt big. Cover the week before it covers you.",
		objective: "Roster at least $155 and keep 2 meals",
		concept: "Cash flow",
		lesson: "Cash flow is timing: money arriving before obligations leave. A positive balance can still fail if it arrives too late.",
		places: ["workplace", "supermarket"],
		check: (state) => state.pendingIncome >= 155 && state.food >= 2
	},
	{
		week: 2,
		chapter: "Emergency funds",
		title: "Build a shock absorber",
		brief: "A buffer turns a surprise from a crisis into an annoying expense.",
		objective: "Reach $280 in savings",
		concept: "Emergency buffer",
		lesson: "An emergency fund is not about earning the highest return. It buys time and keeps a setback away from high-cost debt.",
		places: ["bank", "workplace"],
		check: (state) => state.savings >= 280
	},
	{
		week: 3,
		chapter: "Debt",
		title: "Shrink tomorrow’s bill",
		brief: "Debt can solve today, but interest keeps charging for the favour.",
		objective: "Pay at least $80 toward debt",
		concept: "Cost of credit",
		lesson: "Debt moves spending across time. Interest is the price of that flexibility, so faster repayment reduces future fixed costs.",
		places: ["bank", "workplace"],
		check: (state) => state.metrics.debtPayments >= 80
	},
	{
		week: 4,
		chapter: "Opportunity cost",
		title: "Protect your capacity",
		brief: "Every shift, class, and night out spends more than cash.",
		objective: "Finish with energy and morale at 4+",
		concept: "Opportunity cost",
		lesson: "Opportunity cost is what your choice prevents you doing next. Time and energy are part of the budget too.",
		places: ["apartment", "cafe"],
		check: (state) => state.energy >= 4 && state.morale >= 4
	},
	{
		week: 5,
		chapter: "Human capital",
		title: "Buy future options",
		brief: "The return on learning is uncertain, but so is casual work.",
		objective: "Reach skill level 2",
		concept: "Human capital",
		lesson: "Skills are an asset: they can improve future income and flexibility, but they require time, energy, and money upfront.",
		places: ["university", "workplace"],
		check: (state) => state.skill >= 2
	},
	{
		week: 6,
		chapter: "Needs and wants",
		title: "Fund a life you can repeat",
		brief: "A joyless budget rarely survives contact with a real person.",
		objective: "Keep 3 meals and morale at 5+",
		concept: "Sustainable spending",
		lesson: "A strong budget funds needs, goals, and some enjoyment. Sustainability matters more than one perfect low-spend week.",
		places: ["supermarket", "cafe"],
		check: (state) => state.food >= 3 && state.morale >= 5
	},
	{
		week: 7,
		chapter: "Risk",
		title: "Get ready for the unknown",
		brief: "You cannot predict the surprise. You can decide how exposed it finds you.",
		objective: "Hold $400 savings or less than $100 debt",
		concept: "Financial resilience",
		lesson: "Resilience comes from options: accessible savings, manageable debt, income capacity, and people you can lean on.",
		places: ["bank", "university"],
		check: (state) => state.savings >= 400 || state.debt < 100
	},
	{
		week: 8,
		chapter: "Trade-offs",
		title: "Finish with options",
		brief: "There is no single winning number. Leave future-you room to move.",
		objective: "Cash + savings must exceed debt by $350",
		concept: "Financial stability",
		lesson: "Stability is not maximum wealth. It is the ability to meet commitments, absorb change, and keep pursuing a life you value.",
		places: ["bank", "apartment"],
		check: (state) => state.money + state.savings - state.debt >= 350
	}
];
var ACTION_TYPES = {
	"apartment:rest": "balancer",
	"apartment:plan": "planner",
	"supermarket:essentials": "planner",
	"supermarket:budget": "protector",
	"supermarket:convenience": "balancer",
	"bank:save": "protector",
	"bank:repay": "planner",
	"bank:withdraw": "improviser",
	"workplace:short-shift": "builder",
	"workplace:long-shift": "builder",
	"shopping:shoes": "builder",
	"shopping:browse": "balancer",
	"university:workshop": "builder",
	"university:library": "builder",
	"cafe:coffee": "balancer",
	"cafe:walk": "balancer"
};
var EVENT_TYPES = {
	"laptop-fan:repair": "planner",
	"laptop-fan:borrow": "improviser",
	"laptop-fan:pay-later": "builder",
	"birthday:buffer": "protector",
	"birthday:split": "balancer",
	"birthday:spend": "balancer",
	"shift-cover:cover": "builder",
	"shift-cover:farewell": "balancer",
	"shift-cover:quiet": "protector",
	"rent-rise:stay": "protector",
	"rent-rise:move": "planner",
	"rent-rise:negotiate": "improviser",
	"interest-rise:repay": "planner",
	"interest-rise:buffer": "protector",
	"interest-rise:course": "builder",
	"dental:dentist": "planner",
	"dental:savings": "protector",
	"dental:delay": "improviser",
	"phone:repair": "improviser",
	"phone:contract": "builder",
	"phone:used": "protector",
	"refund:cash": "improviser",
	"refund:save": "protector",
	"refund:debt": "planner",
	"festival:ticket": "balancer",
	"festival:skip": "protector",
	"festival:volunteer": "improviser",
	"extra-hours:apply": "builder",
	"extra-hours:study": "builder",
	"extra-hours:hold": "balancer",
	"power-bill:pay": "planner",
	"power-bill:plan": "improviser",
	"power-bill:cut": "protector"
};
var STARTING_TYPE_POINTS = {
	planner: 0,
	protector: 0,
	builder: 0,
	balancer: 0,
	improviser: 0
};
function dominantType(points) {
	return Object.entries(points).reduce((best, current) => current[1] > best[1] ? current : best, ["planner", -1])[0];
}
function typeForAction(locationId, actionId) {
	return ACTION_TYPES[`${locationId}:${actionId}`] ?? "improviser";
}
function typeForEvent(eventId, choiceId) {
	return EVENT_TYPES[`${eventId}:${choiceId}`] ?? "improviser";
}
//#endregion
//#region game-data/locations.ts
var LOCATIONS = [
	{
		id: "apartment",
		name: "Apartment",
		kicker: "Home base",
		description: "A small place with a large rent. Rest here, or spend time getting organised.",
		actions: [{
			id: "rest",
			label: "Have a proper night in",
			consequence: "Energy +4 · morale +1",
			effects: {
				energy: 4,
				morale: 1
			},
			actions: 1
		}, {
			id: "plan",
			label: "Review bills and plan meals",
			consequence: "Food +1 · energy −1 · morale +1",
			effects: {
				food: 1,
				energy: -1,
				morale: 1
			},
			actions: 1
		}]
	},
	{
		id: "supermarket",
		name: "Supermarket",
		kicker: "Aisle by aisle",
		description: "Food is fuel, comfort, and a weekly calculation. Different baskets solve different problems.",
		actions: [
			{
				id: "essentials",
				label: "Buy the sensible basket",
				consequence: "Cash −$68 · food +6 · energy −1",
				effects: {
					money: -68,
					food: 6,
					energy: -1
				},
				actions: 1,
				requirement: {
					resource: "money",
					minimum: 68
				}
			},
			{
				id: "budget",
				label: "Stretch the basics",
				consequence: "Cash −$39 · food +4 · morale −1",
				effects: {
					money: -39,
					food: 4,
					morale: -1
				},
				actions: 1,
				requirement: {
					resource: "money",
					minimum: 39
				}
			},
			{
				id: "convenience",
				label: "Buy quick, easy meals",
				consequence: "Cash −$92 · food +5 · energy +1",
				effects: {
					money: -92,
					food: 5,
					energy: 1
				},
				actions: 1,
				requirement: {
					resource: "money",
					minimum: 92
				}
			}
		]
	},
	{
		id: "bank",
		name: "Bank",
		kicker: "Future you",
		description: "Cash on hand solves today. Savings and debt shape what happens after the next surprise.",
		actions: [
			{
				id: "save",
				label: "Move $75 into the buffer",
				consequence: "Cash −$75 · savings +$75",
				effects: {
					money: -75,
					savings: 75,
					savingsContributions: 75
				},
				actions: 1,
				requirement: {
					resource: "money",
					minimum: 75
				}
			},
			{
				id: "repay",
				label: "Pay $80 off debt",
				consequence: "Cash −$80 · debt −$80",
				effects: {
					money: -80,
					debt: -80,
					debtPayments: 80
				},
				actions: 1,
				requirement: {
					resource: "money",
					minimum: 80
				}
			},
			{
				id: "withdraw",
				label: "Draw $100 from savings",
				consequence: "Savings −$100 · cash +$100 · resilience used",
				effects: {
					money: 100,
					savings: -100,
					emergencyDraws: 1
				},
				actions: 1,
				requirement: {
					resource: "savings",
					minimum: 100
				}
			}
		]
	},
	{
		id: "workplace",
		name: "Workplace",
		kicker: "Casual roster",
		description: "More hours mean more pay. They also consume the same energy you need for everything else.",
		actions: [{
			id: "short-shift",
			label: "Take a short shift",
			consequence: "Payday +$170 · energy −2",
			effects: { energy: -2 },
			actions: 1
		}, {
			id: "long-shift",
			label: "Take a long shift",
			consequence: "Payday +$260 · energy −3 · morale −1",
			effects: {
				energy: -3,
				morale: -1
			},
			actions: 1
		}]
	},
	{
		id: "shopping",
		name: "Shopping Centre",
		kicker: "Needs meet wants",
		description: "Some purchases buy time. Some buy joy. Both can be worth something.",
		actions: [{
			id: "shoes",
			label: "Replace worn work shoes",
			consequence: "Cash −$88 · energy +2",
			effects: {
				money: -88,
				energy: 2
			},
			actions: 1,
			requirement: {
				resource: "money",
				minimum: 88
			}
		}, {
			id: "browse",
			label: "Have a low-cost browse",
			consequence: "Cash −$24 · morale +2",
			effects: {
				money: -24,
				morale: 2
			},
			actions: 1,
			requirement: {
				resource: "money",
				minimum: 24
			}
		}]
	},
	{
		id: "university",
		name: "University",
		kicker: "Long game",
		description: "Skills take money, time, or both. The return is rarely immediate.",
		actions: [{
			id: "workshop",
			label: "Take a skills workshop",
			consequence: "Cash −$65 · skill +1 · energy −2",
			effects: {
				money: -65,
				skill: 1,
				energy: -2
			},
			actions: 1,
			requirement: {
				resource: "money",
				minimum: 65
			}
		}, {
			id: "library",
			label: "Study at the library",
			consequence: "Skill +1 · energy −3 · morale −1",
			effects: {
				skill: 1,
				energy: -3,
				morale: -1
			},
			actions: 1
		}]
	},
	{
		id: "cafe",
		name: "Park & Café",
		kicker: "A life, not a ledger",
		description: "Time with people and time outside keep the rest of the plan possible.",
		actions: [{
			id: "coffee",
			label: "Catch up over coffee",
			consequence: "Cash −$18 · morale +3 · energy +1",
			effects: {
				money: -18,
				morale: 3,
				energy: 1
			},
			actions: 1,
			requirement: {
				resource: "money",
				minimum: 18
			}
		}, {
			id: "walk",
			label: "Take a long park walk",
			consequence: "Morale +2 · energy +2",
			effects: {
				morale: 2,
				energy: 2
			},
			actions: 1
		}]
	}
];
//#endregion
//#region node_modules/zustand/esm/vanilla.mjs
var createStoreImpl = (createState) => {
	let state;
	const listeners = /* @__PURE__ */ new Set();
	const setState = (partial, replace) => {
		const nextState = typeof partial === "function" ? partial(state) : partial;
		if (!Object.is(nextState, state)) {
			const previousState = state;
			state = (replace != null ? replace : typeof nextState !== "object" || nextState === null) ? nextState : Object.assign({}, state, nextState);
			listeners.forEach((listener) => listener(state, previousState));
		}
	};
	const getState = () => state;
	const getInitialState = () => initialState;
	const subscribe = (listener) => {
		listeners.add(listener);
		return () => listeners.delete(listener);
	};
	const api = {
		setState,
		getState,
		getInitialState,
		subscribe
	};
	const initialState = state = createState(setState, getState, api);
	return api;
};
var createStore = ((createState) => createState ? createStoreImpl(createState) : createStoreImpl);
//#endregion
//#region node_modules/zustand/esm/react.mjs
var identity = (arg) => arg;
function useStore(api, selector = identity) {
	const slice = import_react.useSyncExternalStore(api.subscribe, import_react.useCallback(() => selector(api.getState()), [api, selector]), import_react.useCallback(() => selector(api.getInitialState()), [api, selector]));
	import_react.useDebugValue(slice);
	return slice;
}
var createImpl = (createState) => {
	const api = createStore(createState);
	const useBoundStore = (selector) => useStore(api, selector);
	Object.assign(useBoundStore, api);
	return useBoundStore;
};
var create = ((createState) => createState ? createImpl(createState) : createImpl);
//#endregion
//#region node_modules/zustand/esm/middleware.mjs
function createJSONStorage(getStorage, options) {
	let storage;
	try {
		storage = getStorage();
	} catch (e) {
		return;
	}
	return {
		getItem: (name) => {
			var _a;
			const parse = (str2) => {
				if (str2 === null) return null;
				return JSON.parse(str2, options == null ? void 0 : options.reviver);
			};
			const str = (_a = storage.getItem(name)) != null ? _a : null;
			if (str instanceof Promise) return str.then(parse);
			return parse(str);
		},
		setItem: (name, newValue) => storage.setItem(name, JSON.stringify(newValue, options == null ? void 0 : options.replacer)),
		removeItem: (name) => storage.removeItem(name)
	};
}
var toThenable = (fn) => (input) => {
	try {
		const result = fn(input);
		if (result instanceof Promise) return result;
		return {
			then(onFulfilled) {
				return toThenable(onFulfilled)(result);
			},
			catch(_onRejected) {
				return this;
			}
		};
	} catch (e) {
		return {
			then(_onFulfilled) {
				return this;
			},
			catch(onRejected) {
				return toThenable(onRejected)(e);
			}
		};
	}
};
var persistImpl = (config, baseOptions) => (set, get, api) => {
	let options = {
		storage: createJSONStorage(() => window.localStorage),
		partialize: (state) => state,
		version: 0,
		merge: (persistedState, currentState) => ({
			...currentState,
			...persistedState
		}),
		...baseOptions
	};
	let hasHydrated = false;
	let hydrationVersion = 0;
	const hydrationListeners = /* @__PURE__ */ new Set();
	const finishHydrationListeners = /* @__PURE__ */ new Set();
	let storage = options.storage;
	if (!storage) return config((...args) => {
		console.warn(`[zustand persist middleware] Unable to update item '${options.name}', the given storage is currently unavailable.`);
		set(...args);
	}, get, api);
	const setItem = () => {
		const state = options.partialize({ ...get() });
		return storage.setItem(options.name, {
			state,
			version: options.version
		});
	};
	const savedSetState = api.setState;
	api.setState = (state, replace) => {
		savedSetState(state, replace);
		return setItem();
	};
	const configResult = config((...args) => {
		set(...args);
		return setItem();
	}, get, api);
	api.getInitialState = () => configResult;
	let stateFromStorage;
	const hydrate = () => {
		var _a, _b;
		if (!storage) return;
		const currentVersion = ++hydrationVersion;
		hasHydrated = false;
		hydrationListeners.forEach((cb) => {
			var _a2;
			return cb((_a2 = get()) != null ? _a2 : configResult);
		});
		const postRehydrationCallback = ((_b = options.onRehydrateStorage) == null ? void 0 : _b.call(options, (_a = get()) != null ? _a : configResult)) || void 0;
		return toThenable(storage.getItem.bind(storage))(options.name).then((deserializedStorageValue) => {
			if (deserializedStorageValue) if (typeof deserializedStorageValue.version === "number" && deserializedStorageValue.version !== options.version) {
				if (options.migrate) {
					const migration = options.migrate(deserializedStorageValue.state, deserializedStorageValue.version);
					if (migration instanceof Promise) return migration.then((result) => [true, result]);
					return [true, migration];
				}
				console.error(`State loaded from storage couldn't be migrated since no migrate function was provided`);
			} else return [false, deserializedStorageValue.state];
			return [false, void 0];
		}).then((migrationResult) => {
			var _a2;
			if (currentVersion !== hydrationVersion) return;
			const [migrated, migratedState] = migrationResult;
			stateFromStorage = options.merge(migratedState, (_a2 = get()) != null ? _a2 : configResult);
			set(stateFromStorage, true);
			if (migrated) return setItem();
		}).then(() => {
			if (currentVersion !== hydrationVersion) return;
			postRehydrationCallback?.(get(), void 0);
			stateFromStorage = get();
			hasHydrated = true;
			finishHydrationListeners.forEach((cb) => cb(stateFromStorage));
		}).catch((e) => {
			if (currentVersion !== hydrationVersion) return;
			postRehydrationCallback?.(void 0, e);
		});
	};
	api.persist = {
		setOptions: (newOptions) => {
			options = {
				...options,
				...newOptions
			};
			if (newOptions.storage) storage = newOptions.storage;
		},
		clearStorage: () => {
			storage?.removeItem(options.name);
		},
		getOptions: () => options,
		rehydrate: () => hydrate(),
		hasHydrated: () => hasHydrated,
		onHydrate: (cb) => {
			hydrationListeners.add(cb);
			return () => {
				hydrationListeners.delete(cb);
			};
		},
		onFinishHydration: (cb) => {
			finishHydrationListeners.add(cb);
			return () => {
				finishHydrationListeners.delete(cb);
			};
		}
	};
	if (!options.skipHydration) hydrate();
	return stateFromStorage || configResult;
};
var persist = persistImpl;
//#endregion
//#region lib/game-store.ts
var events = [
	{
		"id": "laptop-fan",
		"category": "Something broke",
		"title": "The laptop fan sounds like a lawnmower.",
		"body": "It still works—for now. Your next roster is posted online and your course notes live on it too.",
		"minWeek": 2,
		"maxWeek": 6,
		"choices": [
			{
				"id": "repair",
				"label": "Book the $145 repair",
				"consequence": "Cash −$145 · morale +1 · energy +1",
				"effects": {
					"money": -145,
					"morale": 1,
					"energy": 1
				}
			},
			{
				"id": "borrow",
				"label": "Borrow a mate’s old laptop",
				"consequence": "Morale −1 · energy −1 · no cash cost",
				"effects": {
					"morale": -1,
					"energy": -1
				}
			},
			{
				"id": "pay-later",
				"label": "Replace it on pay-in-4",
				"consequence": "Debt +$240 · morale +2",
				"effects": {
					"debt": 240,
					"morale": 2
				}
			}
		]
	},
	{
		"id": "birthday",
		"category": "A good surprise",
		"title": "A birthday card arrives with $120 inside.",
		"body": "It is genuinely yours to use. The month has been a grind, and your friends are planning dinner.",
		"minWeek": 2,
		"maxWeek": 6,
		"choices": [
			{
				"id": "buffer",
				"label": "Put it all in the buffer",
				"consequence": "Savings +$120 · cash unchanged",
				"effects": {
					"savings": 120,
					"savingsContributions": 120
				}
			},
			{
				"id": "split",
				"label": "Save half, enjoy half",
				"consequence": "Savings +$60 · cash +$40 · morale +2",
				"effects": {
					"savings": 60,
					"money": 40,
					"morale": 2,
					"savingsContributions": 60
				}
			},
			{
				"id": "spend",
				"label": "Make it a proper night",
				"consequence": "Cash +$35 · morale +4 · energy −1",
				"effects": {
					"money": 35,
					"morale": 4,
					"energy": -1
				}
			}
		]
	},
	{
		"id": "shift-cover",
		"category": "Roster message",
		"title": "Can you cover Saturday night?",
		"body": "The shift pays well. It is also the only night everyone is free for a friend’s farewell.",
		"minWeek": 1,
		"repeatable": true,
		"choices": [
			{
				"id": "cover",
				"label": "Take the shift",
				"consequence": "Cash +$190 · energy −2 · morale −2",
				"effects": {
					"money": 190,
					"energy": -2,
					"morale": -2
				}
			},
			{
				"id": "farewell",
				"label": "Go to the farewell",
				"consequence": "Cash −$42 · morale +3",
				"effects": {
					"money": -42,
					"morale": 3
				}
			},
			{
				"id": "quiet",
				"label": "Decline both and reset",
				"consequence": "Energy +3 · morale +1",
				"effects": {
					"energy": 3,
					"morale": 1
				}
			}
		]
	},
	{
		"id": "rent-rise",
		"category": "Letter under the door",
		"title": "Your rent will rise next month.",
		"body": "The increase is legal and your lease is nearly up. Moving would cost money now but may lower the weekly pressure.",
		"minWeek": 4,
		"maxWeek": 7,
		"choices": [
			{
				"id": "stay",
				"label": "Stay and absorb it",
				"consequence": "Cash −$70 · morale +1",
				"effects": {
					"money": -70,
					"morale": 1
				}
			},
			{
				"id": "move",
				"label": "Pay moving costs for a share house",
				"consequence": "Cash −$210 · savings +$25 · energy −2",
				"effects": {
					"money": -210,
					"savings": 25,
					"energy": -2,
					"savingsContributions": 25
				}
			},
			{
				"id": "negotiate",
				"label": "Ask for a smaller increase",
				"consequence": "Energy −1 · 50/50 outcome represented by a modest $35 cost",
				"effects": {
					"money": -35,
					"energy": -1
				}
			}
		]
	},
	{
		"id": "interest-rise",
		"category": "Bank notice",
		"title": "Variable interest rates have increased.",
		"body": "Your debt will cost more to carry. You could attack it now, protect your cash buffer, or invest in earning more.",
		"minWeek": 5,
		"maxWeek": 8,
		"choices": [
			{
				"id": "repay",
				"label": "Make an extra $150 repayment",
				"consequence": "Cash −$150 · debt −$150",
				"effects": {
					"money": -150,
					"debt": -150,
					"debtPayments": 150
				}
			},
			{
				"id": "buffer",
				"label": "Keep cash liquid",
				"consequence": "Savings +$40 · morale −1",
				"effects": {
					"money": -40,
					"savings": 40,
					"morale": -1,
					"savingsContributions": 40
				}
			},
			{
				"id": "course",
				"label": "Spend $95 on a short course",
				"consequence": "Cash −$95 · skill +2 · energy −1",
				"effects": {
					"money": -95,
					"skill": 2,
					"energy": -1
				}
			}
		]
	},
	{
		"id": "dental",
		"category": "Health",
		"title": "A toothache stops being ignorable.",
		"body": "The dentist can fix it this week. Delaying is cheaper today, but it is hard to work when you cannot sleep.",
		"minWeek": 3,
		"maxWeek": 7,
		"choices": [
			{
				"id": "dentist",
				"label": "Pay the $180 gap",
				"consequence": "Cash −$180 · energy +2",
				"effects": {
					"money": -180,
					"energy": 2
				}
			},
			{
				"id": "savings",
				"label": "Use the emergency buffer",
				"consequence": "Savings −$180 · energy +2 · emergency draw",
				"effects": {
					"savings": -180,
					"energy": 2,
					"emergencyDraws": 1
				}
			},
			{
				"id": "delay",
				"label": "Wait until next payday",
				"consequence": "Energy −3 · morale −1",
				"effects": {
					"energy": -3,
					"morale": -1
				}
			}
		]
	},
	{
		"id": "phone",
		"category": "Daily infrastructure",
		"title": "Your phone takes an unscheduled swim.",
		"body": "You need it for shifts and banking. A repair is uncertain; a replacement means a contract; a basic used model will do less.",
		"minWeek": 4,
		"maxWeek": 8,
		"choices": [
			{
				"id": "repair",
				"label": "Try the $90 repair",
				"consequence": "Cash −$90 · energy −1",
				"effects": {
					"money": -90,
					"energy": -1
				}
			},
			{
				"id": "contract",
				"label": "Take a new phone contract",
				"consequence": "Debt +$320 · morale +2",
				"effects": {
					"debt": 320,
					"morale": 2
				}
			},
			{
				"id": "used",
				"label": "Buy a basic used phone",
				"consequence": "Cash −$130 · morale −1",
				"effects": {
					"money": -130,
					"morale": -1
				}
			}
		]
	},
	{
		"id": "refund",
		"category": "Money back",
		"title": "An old utility account refunds you $86.",
		"body": "It feels like free money, even though it was yours all along.",
		"minWeek": 4,
		"repeatable": true,
		"choices": [
			{
				"id": "cash",
				"label": "Leave it in everyday cash",
				"consequence": "Cash +$86",
				"effects": { "money": 86 }
			},
			{
				"id": "save",
				"label": "Move it straight to savings",
				"consequence": "Savings +$86",
				"effects": {
					"savings": 86,
					"savingsContributions": 86
				}
			},
			{
				"id": "debt",
				"label": "Send it to the debt",
				"consequence": "Debt −$86",
				"effects": {
					"debt": -86,
					"debtPayments": 86
				}
			}
		]
	},
	{
		"id": "festival",
		"category": "The group chat",
		"title": "Everyone is buying festival tickets.",
		"body": "It would be a brilliant weekend. It is also exactly the amount you hoped to add to your buffer this month.",
		"minWeek": 5,
		"maxWeek": 8,
		"choices": [
			{
				"id": "ticket",
				"label": "Buy the ticket",
				"consequence": "Cash −$165 · morale +4",
				"effects": {
					"money": -165,
					"morale": 4
				}
			},
			{
				"id": "skip",
				"label": "Skip it this time",
				"consequence": "Morale −2 · savings +$55",
				"effects": {
					"morale": -2,
					"money": -55,
					"savings": 55,
					"savingsContributions": 55
				}
			},
			{
				"id": "volunteer",
				"label": "Volunteer for entry",
				"consequence": "Energy −3 · morale +2 · cash −$28",
				"effects": {
					"energy": -3,
					"morale": 2,
					"money": -28
				}
			}
		]
	},
	{
		"id": "extra-hours",
		"category": "Opportunity",
		"title": "A supervisor role opens for six weeks.",
		"body": "The pay is better and the experience matters. The hours collide with study and recovery time.",
		"minWeek": 6,
		"maxWeek": 8,
		"choices": [
			{
				"id": "apply",
				"label": "Go for it",
				"consequence": "Cash +$220 · skill +2 · energy −3",
				"effects": {
					"money": 220,
					"skill": 2,
					"energy": -3
				}
			},
			{
				"id": "study",
				"label": "Protect study time",
				"consequence": "Skill +2 · morale +1",
				"effects": {
					"skill": 2,
					"morale": 1
				}
			},
			{
				"id": "hold",
				"label": "Keep the current balance",
				"consequence": "Energy +2 · no financial change",
				"effects": { "energy": 2 }
			}
		]
	},
	{
		"id": "power-bill",
		"category": "Utility bill",
		"title": "The power bill is much higher than expected.",
		"body": "A cold month and an old heater have added $96. You can pay, arrange instalments, or cut back hard.",
		"minWeek": 2,
		"repeatable": true,
		"choices": [
			{
				"id": "pay",
				"label": "Pay it now",
				"consequence": "Cash −$96 · morale +1",
				"effects": {
					"money": -96,
					"morale": 1
				}
			},
			{
				"id": "plan",
				"label": "Use a payment plan",
				"consequence": "Debt +$96 · energy +1",
				"effects": {
					"debt": 96,
					"energy": 1
				}
			},
			{
				"id": "cut",
				"label": "Cut usage and rug up",
				"consequence": "Cash −$38 · morale −2 · energy −1",
				"effects": {
					"money": -38,
					"morale": -2,
					"energy": -1
				}
			}
		]
	}
];
var clamp = (value, min = 0, max = 10) => Math.max(min, Math.min(max, value));
var clampScore = (value) => Math.round(clamp(value, 0, 100));
var initialState = {
	hasStarted: false,
	isComplete: false,
	phase: "brief",
	week: 1,
	money: 410,
	savings: 180,
	debt: 240,
	food: 3,
	energy: 7,
	morale: 6,
	skill: 0,
	actionsLeft: 2,
	pendingIncome: 0,
	selectedFocus: null,
	focusUsed: false,
	activeEventId: null,
	completedEventIds: [],
	history: ["New lease. Eight Sundays. Make each one add up.", "First mission: earn, eat, then face the week."],
	metrics: {
		billsPaid: 0,
		missedPayments: 0,
		savingsContributions: 0,
		debtPayments: 0,
		emergencyDraws: 0,
		weeksWithFood: 0
	},
	typePoints: STARTING_TYPE_POINTS,
	completedGoals: 0,
	lastReport: null,
	settlement: null,
	lastFeedback: null
};
var resourceValue = (state, key) => state[key];
function canAfford(state, action) {
	if (!action.requirement) return true;
	return resourceValue(state, action.requirement.resource) >= action.requirement.minimum;
}
function withTypePoint(points, moneyType, amount) {
	return {
		...points,
		[moneyType]: points[moneyType] + amount
	};
}
function applyEffects(state, effects) {
	let money = state.money + (effects.money ?? 0);
	const savings = Math.max(0, state.savings + (effects.savings ?? 0));
	let debt = Math.max(0, state.debt + (effects.debt ?? 0));
	const metrics = {
		...state.metrics,
		missedPayments: state.metrics.missedPayments + (effects.missedPayments ?? 0),
		savingsContributions: state.metrics.savingsContributions + (effects.savingsContributions ?? 0),
		debtPayments: state.metrics.debtPayments + (effects.debtPayments ?? 0),
		emergencyDraws: state.metrics.emergencyDraws + (effects.emergencyDraws ?? 0),
		weeksWithFood: state.metrics.weeksWithFood + (effects.weeksWithFood ?? 0)
	};
	if (money < 0) {
		debt += Math.abs(money);
		money = 0;
		metrics.missedPayments += 1;
	}
	return {
		money,
		savings,
		debt,
		food: clamp(state.food + (effects.food ?? 0), 0, 12),
		energy: clamp(state.energy + (effects.energy ?? 0)),
		morale: clamp(state.morale + (effects.morale ?? 0)),
		skill: clamp(state.skill + (effects.skill ?? 0)),
		metrics
	};
}
function chooseEvent(week, completed) {
	const eligible = events.filter((event) => week >= event.minWeek && (!event.maxWeek || week <= event.maxWeek) && (event.repeatable || !completed.includes(event.id)));
	if (!eligible.length) return events[week % events.length];
	return eligible[(week * 7 + completed.length * 3) % eligible.length];
}
function feedbackDetail(action, incomeBonus) {
	if (incomeBonus > 0) return `${action.consequence} · focus bonus +$${incomeBonus}`;
	return action.consequence;
}
var useGameStore = create()(persist((set, get) => ({
	...initialState,
	startGame: () => set({
		hasStarted: true,
		phase: "brief"
	}),
	chooseFocus: (focusId) => {
		const state = get();
		if (state.phase !== "brief") return;
		const focus = FOCUSES.find((item) => item.id === focusId);
		if (!focus) return;
		let money = state.money;
		let savings = state.savings;
		let energy = state.energy;
		let morale = state.morale;
		let savingsContribution = 0;
		if (focusId === "safety") {
			savingsContribution = Math.min(35, money);
			money -= savingsContribution;
			savings += savingsContribution;
		}
		if (focusId === "capacity") {
			energy = clamp(energy + 1);
			morale = clamp(morale + 1);
		}
		set({
			phase: "actions",
			selectedFocus: focusId,
			money,
			savings,
			energy,
			morale,
			metrics: {
				...state.metrics,
				savingsContributions: state.metrics.savingsContributions + savingsContribution
			},
			typePoints: withTypePoint(state.typePoints, focus.moneyType, 1),
			history: [`Week ${state.week} focus: ${focus.title}.`, ...state.history].slice(0, 7),
			lastFeedback: {
				id: Date.now(),
				title: focus.title,
				detail: focus.benefit,
				moneyType: focus.moneyType
			}
		});
	},
	performAction: (locationId, action) => {
		const state = get();
		if (state.phase !== "actions" || state.actionsLeft < action.actions || state.activeEventId || !canAfford(state, action)) return;
		let pendingIncome = state.pendingIncome;
		let incomeBonus = 0;
		let focusUsed = state.focusUsed;
		if (locationId === "workplace") {
			pendingIncome += action.id === "long-shift" ? 260 : 170;
			if (state.selectedFocus === "income" && !state.focusUsed) {
				incomeBonus = 35;
				pendingIncome += incomeBonus;
				focusUsed = true;
			}
		}
		const next = applyEffects(state, action.effects);
		const moneyType = typeForAction(locationId, action.id);
		set({
			...next,
			pendingIncome,
			focusUsed,
			actionsLeft: state.actionsLeft - action.actions,
			typePoints: withTypePoint(state.typePoints, moneyType, 2),
			history: [`${LOCATIONS.find((location) => location.id === locationId)?.name}: ${action.label}.`, ...state.history].slice(0, 7),
			lastFeedback: {
				id: Date.now(),
				title: action.label,
				detail: feedbackDetail(action, incomeBonus),
				moneyType
			}
		});
	},
	endWeek: () => {
		const state = get();
		if (state.phase !== "actions" || state.isComplete) return;
		const fixedCosts = 248;
		const interest = Math.ceil(state.debt * .015);
		const foodUsed = Math.min(2, state.food);
		const foodShortfall = Math.max(0, 2 - state.food);
		const emergencyFood = foodShortfall * 29;
		const totalOut = fixedCosts + interest + emergencyFood;
		let available = state.money + state.pendingIncome;
		let debt = state.debt + interest;
		let missedPayments = state.metrics.missedPayments;
		if (available >= totalOut) available -= totalOut;
		else {
			debt += totalOut - available;
			available = 0;
			missedPayments += 1;
		}
		const event = chooseEvent(state.week, state.completedEventIds);
		set({
			phase: "event",
			money: available,
			debt,
			food: Math.max(0, state.food - foodUsed),
			energy: clamp(state.energy + 2 - foodShortfall * 2),
			morale: clamp(state.morale - foodShortfall),
			actionsLeft: 0,
			activeEventId: event.id,
			settlement: {
				openingCash: state.money,
				income: state.pendingIncome,
				fixedCosts,
				interest,
				emergencyFood
			},
			metrics: {
				...state.metrics,
				billsPaid: state.metrics.billsPaid + 1,
				missedPayments,
				weeksWithFood: state.metrics.weeksWithFood + (foodShortfall === 0 ? 1 : 0)
			},
			history: [`Sunday: $${totalOut} out, $${state.pendingIncome} payday.`, ...state.history].slice(0, 7)
		});
	},
	resolveEvent: (choice) => {
		const state = get();
		if (state.phase !== "event" || !state.activeEventId) return;
		const currentEvent = events.find((event) => event.id === state.activeEventId);
		const moneyType = typeForEvent(currentEvent?.id ?? state.activeEventId, choice.id);
		const next = applyEffects(state, choice.effects);
		const mission = WEEK_MISSIONS[state.week - 1];
		const missionState = {
			...state,
			...next
		};
		const goalMet = mission.check(missionState);
		set({
			...next,
			phase: "debrief",
			activeEventId: null,
			typePoints: withTypePoint(state.typePoints, moneyType, 2),
			completedGoals: state.completedGoals + (goalMet ? 1 : 0),
			completedEventIds: currentEvent && !currentEvent.repeatable ? [...state.completedEventIds, currentEvent.id] : state.completedEventIds,
			lastReport: {
				week: state.week,
				income: state.settlement?.income ?? 0,
				fixedCosts: state.settlement?.fixedCosts ?? 248,
				interest: state.settlement?.interest ?? 0,
				emergencyFood: state.settlement?.emergencyFood ?? 0,
				openingCash: state.settlement?.openingCash ?? state.money,
				closingCash: next.money ?? state.money,
				goalMet,
				goalTitle: mission.objective,
				eventTitle: currentEvent?.title ?? "Something unexpected",
				choiceLabel: choice.label,
				lessonTitle: mission.concept,
				lesson: mission.lesson,
				moneyType
			},
			history: [`${currentEvent?.title ?? "This week"} — ${choice.label}.`, ...state.history].slice(0, 7)
		});
	},
	continueFromDebrief: () => {
		const state = get();
		if (state.phase !== "debrief") return;
		if (state.week >= 8) {
			set({
				phase: "complete",
				isComplete: true
			});
			return;
		}
		set({
			phase: "brief",
			week: state.week + 1,
			actionsLeft: 2,
			pendingIncome: 0,
			selectedFocus: null,
			focusUsed: false,
			settlement: null,
			lastFeedback: null
		});
	},
	resetGame: () => set({ ...initialState }),
	score: () => {
		const state = get();
		const budgeting = clampScore(42 + state.metrics.billsPaid * 5 + state.metrics.weeksWithFood * 3 - state.metrics.missedPayments * 16);
		const resilience = clampScore(28 + state.savings / 10 + state.energy * 2 + state.morale * 2 - state.metrics.emergencyDraws * 8);
		const savings = clampScore(18 + state.savings / 8 + state.metrics.savingsContributions / 12);
		const debtManagement = clampScore(76 - state.debt / 7 + state.metrics.debtPayments / 5 - state.metrics.missedPayments * 8);
		const planning = clampScore(25 + state.skill * 10 + state.completedGoals * 7 + state.metrics.savingsContributions / 18);
		return {
			budgeting,
			resilience,
			savings,
			debtManagement,
			planning,
			total: Math.round(budgeting * .24 + resilience * .22 + savings * .18 + debtManagement * .2 + planning * .16)
		};
	}
}), {
	name: "vector-yflc-save-v2",
	storage: createJSONStorage(() => localStorage),
	partialize: (state) => Object.fromEntries(Object.entries(state).filter(([, value]) => typeof value !== "function"))
}));
var getEventById = (id) => events.find((event) => event.id === id) ?? null;
function currentMoneyType(points) {
	const id = dominantType(points);
	return {
		id,
		...MONEY_TYPES[id]
	};
}
//#endregion
//#region components/VectorGame.tsx
var money = new Intl.NumberFormat("en-AU", {
	style: "currency",
	currency: "AUD",
	maximumFractionDigits: 0
});
function meter(value) {
	return `${value}/10`;
}
function VectorGame() {
	const game = useGameStore();
	const [activeLocation, setActiveLocation] = (0, import_react.useState)(null);
	const [nearby, setNearby] = (0, import_react.useState)(null);
	const [hydrated, setHydrated] = (0, import_react.useState)(false);
	const [showTypes, setShowTypes] = (0, import_react.useState)(false);
	const [feedbackVisible, setFeedbackVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setHydrated(true);
		const nearHandler = (event) => setNearby(event.detail);
		const openHandler = (event) => {
			if (useGameStore.getState().phase !== "actions") return;
			const { id } = event.detail;
			setActiveLocation(LOCATIONS.find((location) => location.id === id) ?? null);
		};
		window.addEventListener("vector-nearby", nearHandler);
		window.addEventListener("vector-open-location", openHandler);
		return () => {
			window.removeEventListener("vector-nearby", nearHandler);
			window.removeEventListener("vector-open-location", openHandler);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!game.lastFeedback) return;
		setFeedbackVisible(true);
		const timer = window.setTimeout(() => setFeedbackVisible(false), 2600);
		return () => window.clearTimeout(timer);
	}, [game.lastFeedback?.id]);
	const activeEvent = getEventById(game.activeEventId);
	const mission = WEEK_MISSIONS[game.week - 1];
	const missionMet = mission?.check(game) ?? false;
	const typeProfile = currentMoneyType(game.typePoints);
	const score = (0, import_react.useMemo)(() => game.score(), [
		game.money,
		game.savings,
		game.debt,
		game.energy,
		game.morale,
		game.skill,
		game.metrics,
		game.completedGoals,
		game.isComplete
	]);
	const weeklyOut = 248 + Math.ceil(game.debt * .015);
	const forecast = game.money + game.pendingIncome - weeklyOut;
	const currentInstruction = game.phase === "brief" ? "Choose this week’s strategy" : game.phase === "actions" && game.actionsLeft > 0 ? `Pick ${game.actionsLeft} move${game.actionsLeft === 1 ? "" : "s"} from the town` : game.phase === "actions" ? "Moves spent — resolve Sunday" : game.phase === "event" ? "Handle the week’s surprise" : game.phase === "debrief" ? "Read the weekly receipt" : "Run complete";
	const openLocation = (id) => {
		if (game.phase !== "actions" || game.actionsLeft === 0) return;
		setActiveLocation(LOCATIONS.find((location) => location.id === id) ?? null);
	};
	const openNearby = () => nearby && openLocation(nearby.id);
	const sendMove = (direction) => window.dispatchEvent(new CustomEvent("vector-move", { detail: direction }));
	if (!hydrated) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "vector-shell",
		"aria-busy": "true"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "vector-shell",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "masthead",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "wordmark",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "wordmark-mark",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "VECTOR" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "the eight-week money run" })] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "run-progress",
						"aria-label": `Week ${game.week} of 8`,
						children: Array.from({ length: 8 }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `run-progress__week ${index + 1 < game.week ? "run-progress__week--done" : index + 1 === game.week ? "run-progress__week--current" : ""}`,
							children: index + 1
						}, index))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "masthead-meta",
						children: [
							"8 weeks · 2 moves each",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
							"one financial pattern"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "game-grid",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "game-column",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "resource-strip",
							"aria-label": "Current resources",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resource, {
									label: "Cash",
									value: money.format(game.money),
									warn: game.money < 120
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resource, {
									label: "Savings",
									value: money.format(game.savings)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resource, {
									label: "Debt",
									value: money.format(game.debt),
									warn: game.debt > 500
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resource, {
									label: "Food",
									value: `${game.food} meals`,
									warn: game.food < 2
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resource, {
									label: "Energy",
									value: meter(game.energy),
									warn: game.energy < 3
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resource, {
									label: "Morale",
									value: meter(game.morale),
									warn: game.morale < 3
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "now-banner",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "now-banner__label",
									children: "Do this now"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: currentInstruction }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "now-banner__phase",
									children: game.phase === "actions" ? `${game.actionsLeft}/2 moves left` : game.phase
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "game-frame",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GameCanvas, {}),
								nearby && game.phase === "actions" && game.actionsLeft > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									className: "location-prompt",
									onClick: openNearby,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "E" }),
										" Enter ",
										nearby.name
									]
								}),
								game.phase !== "actions" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "map-paused",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Town paused" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: currentInstruction })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mobile-controls",
									"aria-label": "Touch controls",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "d-pad",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => sendMove("up"),
												"aria-label": "Move up",
												children: "↑"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => sendMove("left"),
												"aria-label": "Move left",
												children: "←"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => sendMove("down"),
												"aria-label": "Move down",
												children: "↓"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => sendMove("right"),
												"aria-label": "Move right",
												children: "→"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										className: "interact-mobile",
										onClick: () => window.dispatchEvent(new CustomEvent("vector-interact")),
										"aria-label": "Interact",
										children: "E"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							className: "fast-travel",
							"aria-label": "Fast travel",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "fast-travel__label",
								children: "Fast travel"
							}), LOCATIONS.map((location) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => openLocation(location.id),
								disabled: game.phase !== "actions" || game.actionsLeft === 0,
								className: mission?.places.includes(location.id) ? "fast-travel__recommended" : "",
								children: [location.name, mission?.places.includes(location.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { children: "mission" })]
							}, location.id))]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "ledger",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ledger-head",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "eyebrow",
								children: [
									"Week ",
									game.week,
									" mission"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: mission.title })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "save-state",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "save-dot" }), "saved"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: `mission-card ${missionMet ? "mission-card--met" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mission-card__chapter",
									children: mission.chapter
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: mission.objective }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mission-card__status",
									children: missionMet ? "✓ Objective ready" : "○ Still in progress"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ledger-section money-flow",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ledger-section__head",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Sunday money" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: forecast >= 0 ? "covered" : "short" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bill-row",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cash now" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: money.format(game.money) })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "income-row",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pay coming" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["+", money.format(game.pendingIncome)] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bill-row",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rent + bills + interest" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["−", money.format(weeklyOut)] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `forecast-row ${forecast < 0 ? "forecast-row--danger" : ""}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Forecast" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: money.format(forecast) })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "type-card",
							onClick: () => setShowTypes(true),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "eyebrow",
									children: "Your pattern so far"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									style: { color: typeProfile.colour },
									children: typeProfile.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: typeProfile.short }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "type-card__link",
									children: "See all five money types →"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "activity-log",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Run log" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: game.history.slice(0, 3).map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item }, `${item}-${index}`)) })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "end-week",
							onClick: game.endWeek,
							disabled: game.phase !== "actions",
							children: game.phase === "actions" && game.actionsLeft > 0 ? `Resolve early · ${game.actionsLeft} move${game.actionsLeft === 1 ? "" : "s"} unused` : game.phase === "actions" ? "Resolve Sunday →" : currentInstruction
						})
					]
				})]
			}),
			!game.hasStarted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overlay",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "intro-card",
					"aria-modal": "true",
					role: "dialog",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "eyebrow",
							children: "YFLC presents"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "intro-title",
							children: "VECTOR"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "intro-deck",
							children: "Eight weeks. Two moves each. Keep the rent paid, absorb the surprises, and discover how you naturally use money."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "intro-rules",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "intro-rule",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "1 · Pick a focus" }), "Choose what matters this week: safety, income, or capacity."]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "intro-rule",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "2 · Make two moves" }), "Fast-travel to work, shop, bank, study, rest, or see friends."]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "intro-rule",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "3 · Face Sunday" }), "Pay the week, handle a surprise, then read what your choice taught."]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "intro-goal",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Win condition" }), "Finish with options—not necessarily the most cash."]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "pixel-button",
							onClick: game.startGame,
							children: "Start the 10-minute run →"
						})
					]
				})
			}),
			game.hasStarted && game.phase === "brief" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overlay",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "modal-card week-brief",
					"aria-modal": "true",
					role: "dialog",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "event-seal",
							children: [
								"Week ",
								game.week,
								" of ",
								8,
								" · ",
								mission.chapter
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "modal-kicker",
							children: "Your mission"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: mission.title }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "modal-copy",
							children: mission.brief
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "assignment",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Assignment" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: mission.objective }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["Suggested: ", mission.places.map((id) => LOCATIONS.find((item) => item.id === id)?.name).join(" + ")] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "focus-prompt",
							children: "Choose your strategy for this week"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "focus-grid",
							children: FOCUSES.map((focus, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: "focus-card",
								onClick: () => game.chooseFocus(focus.id),
								"data-key": String.fromCharCode(65 + index),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "focus-card__key",
										children: String.fromCharCode(65 + index)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TypeChip, { type: focus.moneyType }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: focus.title }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: focus.body }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: focus.benefit })
								]
							}, focus.id))
						})
					]
				})
			}),
			activeLocation && game.phase === "actions" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overlay",
				onMouseDown: () => setActiveLocation(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "modal-card location-modal",
					"aria-modal": "true",
					role: "dialog",
					onMouseDown: (event) => event.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "modal-close",
							onClick: () => setActiveLocation(null),
							"aria-label": "Close",
							children: "×"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "modal-kicker",
							children: activeLocation.kicker
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: activeLocation.name }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "modal-copy",
							children: activeLocation.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "choice-list",
							children: activeLocation.actions.map((action, index) => {
								const available = game.actionsLeft >= action.actions && canAfford(game, action);
								const moneyType = typeForAction(activeLocation.id, action.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									className: "choice-button",
									"data-key": String.fromCharCode(65 + index),
									disabled: !available,
									onClick: () => {
										game.performAction(activeLocation.id, action);
										setActiveLocation(null);
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TypeChip, { type: moneyType }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: action.label }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [action.consequence, !available && " · unavailable"] })
									]
								}, action.id);
							})
						})
					]
				})
			}),
			activeEvent && game.phase === "event" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overlay",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "modal-card event-card",
					"aria-modal": "true",
					role: "dialog",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "event-seal",
							children: "Sunday surprise · choose one"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "modal-kicker",
							children: activeEvent.category
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: activeEvent.title }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "modal-copy",
							children: activeEvent.body
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "choice-list",
							children: activeEvent.choices.map((choice, index) => {
								const moneyType = typeForEvent(activeEvent.id, choice.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									className: "choice-button",
									"data-key": String.fromCharCode(65 + index),
									onClick: () => game.resolveEvent(choice),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TypeChip, { type: moneyType }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: choice.label }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: choice.consequence })
									]
								}, choice.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "no-perfect",
							children: "No perfect answer. Pick the cost you can live with."
						})
					]
				})
			}),
			game.phase === "debrief" && game.lastReport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overlay",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "modal-card debrief-card",
					"aria-modal": "true",
					role: "dialog",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "receipt-head",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "eyebrow",
								children: [
									"Week ",
									game.lastReport.week,
									" receipt"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "What just happened" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `goal-stamp ${game.lastReport.goalMet ? "goal-stamp--met" : ""}`,
								children: game.lastReport.goalMet ? "mission met" : "not this time"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "receipt",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Opening cash" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: money.format(game.lastReport.openingCash) })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "receipt__in",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Payday" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["+", money.format(game.lastReport.income)] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rent + bills" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["−", money.format(game.lastReport.fixedCosts)] })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Debt interest" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["−", money.format(game.lastReport.interest)] })] }),
								game.lastReport.emergencyFood > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Emergency food" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["−", money.format(game.lastReport.emergencyFood)] })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "receipt__total",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cash after surprise" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: money.format(game.lastReport.closingCash) })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "choice-recap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TypeChip, { type: game.lastReport.moneyType }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"You chose ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: game.lastReport.choiceLabel }),
								". That leaned ",
								MONEY_TYPES[game.lastReport.moneyType].name,
								"."
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lesson-card",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Money concept unlocked" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: game.lastReport.lessonTitle }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: game.lastReport.lesson })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "pixel-button debrief-next",
							onClick: game.continueFromDebrief,
							children: game.week >= 8 ? "Reveal my financial type →" : `Continue to week ${game.week + 1} →`
						})
					]
				})
			}),
			game.phase === "complete" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overlay",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "score-card final-card",
					"aria-modal": "true",
					role: "dialog",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "eyebrow",
							children: [
								"Run complete · ",
								game.completedGoals,
								"/",
								8,
								" missions"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Your financial type is" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "final-type",
							style: { color: typeProfile.colour },
							children: typeProfile.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "final-type__verb",
							children: [
								"You tend to ",
								typeProfile.verb,
								"."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "modal-copy",
							children: typeProfile.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "type-watchout",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Useful watch-out" }), typeProfile.watchout]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "final-scoreline",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: score.total }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "stability" })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: money.format(game.savings) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "savings" })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: money.format(game.debt) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "debt" })] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "score-bars compact-score-bars",
							children: [
								["Budgeting", score.budgeting],
								["Resilience", score.resilience],
								["Savings", score.savings],
								["Debt", score.debtManagement],
								["Planning", score.planning]
							].map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "score-row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "score-track",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "score-fill",
											style: { width: `${value}%` }
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: value })
								]
							}, label))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "type-not-grade",
							children: "A financial type is a tendency, not a grade. Strong players learn when to borrow from the other four."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "score-actions",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "pixel-button",
								onClick: game.resetGame,
								children: "Try a different pattern"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "text-button",
								onClick: () => setShowTypes(true),
								children: "Compare all types"
							})]
						})
					]
				})
			}),
			showTypes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overlay overlay--top",
				onMouseDown: () => setShowTypes(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "modal-card types-modal",
					"aria-modal": "true",
					role: "dialog",
					onMouseDown: (event) => event.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "modal-close",
							onClick: () => setShowTypes(false),
							"aria-label": "Close",
							children: "×"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "modal-kicker",
							children: "Five patterns · no hierarchy"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "How do you use money?" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "modal-copy",
							children: "Your type is the pattern behind your choices. Financial stability usually needs all five at different moments."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "types-grid",
							children: Object.keys(MONEY_TYPES).map((id) => {
								const type = MONEY_TYPES[id];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: `type-explainer ${dominantType(game.typePoints) === id ? "type-explainer--active" : ""}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "type-explainer__swatch",
										style: { background: type.colour }
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: type.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: type.description }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["Watch-out: ", type.watchout] })
									] })]
								}, id);
							})
						})
					]
				})
			}),
			game.lastFeedback && feedbackVisible && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "feedback-toast",
				role: "status",
				"aria-live": "polite",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TypeChip, { type: game.lastFeedback.moneyType }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: game.lastFeedback.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: game.lastFeedback.detail })] })]
			})
		]
	});
}
function TypeChip({ type }) {
	const profile = MONEY_TYPES[type];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "type-chip",
		style: { "--type-colour": profile.colour },
		children: profile.name
	});
}
function Resource({ label, value, warn = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `resource-chip ${warn ? "resource-chip--warn" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "resource-chip__label",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "resource-chip__value",
			children: value
		})]
	});
}
//#endregion
export { VectorGame };
