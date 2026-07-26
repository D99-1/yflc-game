"use client";

import { useEffect, useRef } from "react";

type NearbyDetail = { id: string; name: string } | null;
type TownLocation = {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export function GameCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let game: import("phaser").Game | null = null;
    let cancelled = false;

    async function boot() {
      const Phaser = await import("phaser");
      if (cancelled || !mountRef.current) return;

      class TownScene extends Phaser.Scene {
        private player!: import("phaser").Types.Physics.Arcade.SpriteWithDynamicBody;
        private cursors!: import("phaser").Types.Input.Keyboard.CursorKeys;
        private keys!: Record<string, import("phaser").Input.Keyboard.Key>;
        private locationObjects: TownLocation[] = [];
        private nearbyId: string | null = null;
        private destination: import("phaser").Math.Vector2 | null = null;
        private moveHandler?: EventListener;
        private interactHandler?: EventListener;

        constructor() {
          super("town");
        }

        preload() {
          this.load.tilemapTiledJSON("town-map", "/maps/town.tmj");
        }

        create() {
          const map = this.make.tilemap({ key: "town-map" });
          this.cameras.main.setBackgroundColor("#7f9b67");

          const terrain = this.add.graphics();
          for (let y = 0; y < 24; y += 1) {
            for (let x = 0; x < 40; x += 1) {
              const tint = (x + y) % 3 === 0 ? 0x829e6a : 0x799361;
              terrain.fillStyle(tint, 1);
              terrain.fillRect(x * 16, y * 16, 16, 16);
              if ((x * 11 + y * 7) % 17 === 0) {
                terrain.fillStyle(0x668254, 1);
                terrain.fillRect(x * 16 + 3, y * 16 + 5, 2, 2);
              }
            }
          }

          terrain.fillStyle(0xd9c79b, 1);
          terrain.fillRect(0, 164, 640, 64);
          terrain.fillRect(280, 0, 64, 384);
          terrain.fillStyle(0xc1ae82, 1);
          terrain.fillRect(0, 190, 640, 4);
          terrain.fillRect(310, 0, 4, 384);
          terrain.fillStyle(0x7397a0, 1);
          terrain.fillRect(470, 270, 170, 114);
          terrain.fillStyle(0x5e828c, 1);
          terrain.fillRect(470, 276, 170, 4);

          const locationLayer = map.getObjectLayer("Locations");
          const palette: Record<string, [number, number]> = {
            apartment: [0xc57554, 0x8e4132],
            supermarket: [0xe1c15b, 0x547459],
            bank: [0xe8dcc1, 0x3e6d7d],
            workplace: [0x8d98a0, 0x49545e],
            shopping: [0xc59269, 0x754e3d],
            university: [0xb9b1ce, 0x5d547f],
            cafe: [0xe8cda5, 0x7b5943],
          };

          locationLayer?.objects.forEach((object) => {
            const id = object.name.toLowerCase();
            const name =
              object.properties?.find(
                (property: { name: string }) => property.name === "label",
              )?.value ?? object.name;
            const x = object.x ?? 0;
            const y = object.y ?? 0;
            const width = object.width ?? 80;
            const height = object.height ?? 56;
            const [wall, roof] = palette[id] ?? [0xd4c6a8, 0x515b50];

            this.locationObjects.push({ id, name, x, y, width, height });
            this.drawBuilding(x, y, width, height, wall, roof, id, name);
          });

          this.drawTrees();
          this.drawPlayerTexture();
          this.player = this.physics.add.sprite(312, 248, "vector-player");
          this.player.setDepth(20);
          this.player.setCollideWorldBounds(true);
          this.player.body.setSize(10, 9).setOffset(3, 9);

          this.cursors = this.input.keyboard!.createCursorKeys();
          this.keys = this.input.keyboard!.addKeys(
            "W,A,S,D,E",
          ) as Record<string, import("phaser").Input.Keyboard.Key>;
          this.input.keyboard!.on("keydown-E", () => this.openNearby());

          this.input.on("pointerdown", (pointer: import("phaser").Input.Pointer) => {
            const point = pointer.positionToCamera(
              this.cameras.main,
            ) as import("phaser").Math.Vector2;
            this.destination = new Phaser.Math.Vector2(point.x, point.y);
          });

          this.moveHandler = ((event: CustomEvent<string>) => {
            const steps: Record<string, [number, number]> = {
              up: [0, -22],
              down: [0, 22],
              left: [-22, 0],
              right: [22, 0],
            };
            const [dx, dy] = steps[event.detail] ?? [0, 0];
            this.player.setPosition(
              Phaser.Math.Clamp(this.player.x + dx, 8, 632),
              Phaser.Math.Clamp(this.player.y + dy, 8, 376),
            );
            this.checkNearby();
          }) as EventListener;
          this.interactHandler = (() => this.openNearby()) as EventListener;
          window.addEventListener("vector-move", this.moveHandler);
          window.addEventListener("vector-interact", this.interactHandler);

          this.checkNearby();
          this.cameras.main.fadeIn(350, 22, 25, 35);
        }

        private drawBuilding(
          x: number,
          y: number,
          width: number,
          height: number,
          wall: number,
          roof: number,
          id: string,
          name: string,
        ) {
          const g = this.add.graphics();
          g.setDepth(5);
          g.fillStyle(0x29332d, 0.38);
          g.fillRect(x + 5, y + 7, width, height);
          g.fillStyle(wall, 1);
          g.fillRect(x, y + 13, width, height - 13);
          g.fillStyle(roof, 1);
          g.fillRect(x - 4, y + 5, width + 8, 16);
          g.fillStyle(0x1b2224, 1);
          g.fillRect(x - 4, y + 5, width + 8, 4);
          g.fillRect(x + width / 2 - 6, y + height - 16, 12, 16);
          g.fillStyle(0xf0d99d, 1);
          g.fillRect(x + 10, y + 28, 13, 10);
          g.fillRect(x + width - 23, y + 28, 13, 10);
          g.lineStyle(2, 0x1b2224, 1);
          g.strokeRect(x + 10, y + 28, 13, 10);
          g.strokeRect(x + width - 23, y + 28, 13, 10);

          if (id === "supermarket") {
            g.fillStyle(0xe9e2c7, 1);
            for (let stripe = 0; stripe < 5; stripe += 1) {
              g.fillRect(x + stripe * 18, y + 18, 9, 6);
            }
          }
          if (id === "bank" || id === "university") {
            g.fillStyle(0xe7dec7, 1);
            for (let column = 0; column < 4; column += 1) {
              g.fillRect(x + 12 + column * 17, y + 22, 5, height - 25);
            }
          }
          if (id === "workplace") {
            g.fillStyle(0x3b444a, 1);
            g.fillRect(x + width - 21, y - 15, 12, 25);
            g.fillStyle(0xd9cab1, 1);
            g.fillRect(x + width - 17, y - 22, 6, 5);
          }

          const label = this.add
            .text(x + width / 2, y - 7, name.toUpperCase(), {
              fontFamily: "Menlo, monospace",
              fontSize: "9px",
              fontStyle: "bold",
              color: "#fff8df",
              backgroundColor: "#161923",
              padding: { x: 4, y: 2 },
              resolution: 2,
            })
            .setOrigin(0.5)
            .setDepth(9);
          label.setInteractive({ useHandCursor: true });
          label.on("pointerdown", () => {
            window.dispatchEvent(
              new CustomEvent("vector-open-location", {
                detail: { id, name },
              }),
            );
          });
        }

        private drawTrees() {
          const trees = [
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
            [592, 245],
          ];
          trees.forEach(([x, y]) => {
            const g = this.add.graphics().setDepth(7);
            g.fillStyle(0x263d35, 0.35);
            g.fillRect(x + 4, y + 8, 17, 17);
            g.fillStyle(0x315542, 1);
            g.fillRect(x, y + 3, 20, 14);
            g.fillStyle(0x486c4d, 1);
            g.fillRect(x + 4, y, 12, 20);
            g.fillStyle(0x6f8453, 1);
            g.fillRect(x + 6, y + 3, 5, 5);
            g.fillStyle(0x654a32, 1);
            g.fillRect(x + 8, y + 18, 4, 9);
          });
        }

        private drawPlayerTexture() {
          const g = this.make.graphics({ x: 0, y: 0 });
          g.fillStyle(0x161923, 1);
          g.fillRect(4, 0, 8, 3);
          g.fillRect(2, 3, 12, 7);
          g.fillStyle(0xd49a72, 1);
          g.fillRect(4, 4, 8, 6);
          g.fillStyle(0x161923, 1);
          g.fillRect(5, 6, 2, 2);
          g.fillRect(10, 6, 2, 2);
          g.fillStyle(0xc55b3c, 1);
          g.fillRect(3, 10, 11, 6);
          g.fillStyle(0xf2e8cf, 1);
          g.fillRect(1, 11, 3, 5);
          g.fillRect(13, 11, 3, 5);
          g.fillStyle(0x263d35, 1);
          g.fillRect(4, 16, 4, 3);
          g.fillRect(10, 16, 4, 3);
          g.generateTexture("vector-player", 16, 19);
          g.destroy();
        }

        private openNearby() {
          const nearby = this.locationObjects.find(
            (location) => location.id === this.nearbyId,
          );
          if (!nearby) return;
          window.dispatchEvent(
            new CustomEvent("vector-open-location", {
              detail: { id: nearby.id, name: nearby.name },
            }),
          );
        }

        private checkNearby() {
          let closest: TownLocation | undefined;
          let closestDistance = Number.POSITIVE_INFINITY;
          for (const location of this.locationObjects) {
            const cx = location.x + location.width / 2;
            const cy = location.y + location.height / 2;
            const distance = Phaser.Math.Distance.Between(
              this.player.x,
              this.player.y,
              cx,
              cy,
            );
            if (distance < closestDistance && distance < 88) {
              closest = location;
              closestDistance = distance;
            }
          }

          const detail: NearbyDetail = closest
            ? { id: closest.id, name: closest.name }
            : null;
          if (detail?.id !== this.nearbyId) {
            this.nearbyId = detail?.id ?? null;
            window.dispatchEvent(
              new CustomEvent("vector-nearby", { detail }),
            );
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
          } else if (this.destination) {
            const distance = Phaser.Math.Distance.Between(
              this.player.x,
              this.player.y,
              this.destination.x,
              this.destination.y,
            );
            if (distance < 5) {
              this.destination = null;
              this.player.setVelocity(0);
            } else {
              this.physics.moveToObject(this.player, this.destination, speed);
            }
          } else {
            this.player.setVelocity(0);
          }

          this.player.setFlipX(this.player.body.velocity.x < 0);
          if (this.player.body.velocity.lengthSq() > 0) {
            this.player.y += Math.sin(this.time.now / 85) * 0.07;
          }
          this.checkNearby();
        }

        shutdown() {
          if (this.moveHandler)
            window.removeEventListener("vector-move", this.moveHandler);
          if (this.interactHandler)
            window.removeEventListener("vector-interact", this.interactHandler);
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
          arcade: { debug: false },
        },
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        scene: TownScene,
      });
    }

    void boot();
    return () => {
      cancelled = true;
      game?.destroy(true);
    };
  }, []);

  return <div ref={mountRef} className="game-canvas" aria-label="VECTOR town map" />;
}
