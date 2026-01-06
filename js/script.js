$(function () {
  // state
  var player1 = [], player2 = [], cards = [], playedCards = [];

  // DOM
  var $draw = $("#draw-button");
  var $player1Card = $("#player1-card");
  var $player2Card = $("#player2-card");
  var $player1Suit = $("#suit-display-1");
  var $player2Suit = $("#suit-display-2");
  var $player1Deck = $("#player1-deck");
  var $player2Deck = $("#player2-deck");
  var $winner = $("#winner");

  // suits and simple visuals
  var suitSymbol = {1: "♠", 2: "♥", 3: "♦", 4: "♣"};
  var suitColor = {1: "black", 2: "red", 3: "red", 4: "black"};
  var cardBackHtml = "<div class='card-back'>Back</div>";

  // build and shuffle deck
  for (var n = 1; n <= 13; n++) {
    for (var s = 1; s <= 4; s++) cards.push([n, s]);
  }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }
  shuffle(cards);

  // deal
  var half = Math.floor(cards.length / 2);
  player1 = cards.slice(0, half);
  player2 = cards.slice(half);

  function updateCounts() {
    if ($player1Deck.length) $player1Deck.text(player1.length);
    if ($player2Deck.length) $player2Deck.text(player2.length);
  }
  updateCounts();

  function renderCardNumber($el, number) {
    if (!Number.isFinite(number)) { $el.html(""); return; }
    if (number === 1) $el.text("A");
    else if (number === 11) $el.text("J");
    else if (number === 12) $el.text("Q");
    else if (number === 13) $el.text("K");
    else $el.text(String(number));
  }

  function renderSuit($el, suitIndex) {
    if (!suitIndex) { $el.text(""); return; }
    $el.text(suitSymbol[suitIndex]);
    $el.css("color", suitColor[suitIndex] || "black");
    $el.show();
  }

  function showWarMessage() {
    var h1 = document.querySelector('header h1');
    var warMsg = document.getElementById('war-message');
    if (!warMsg) {
      warMsg = document.createElement('div');
      warMsg.id = 'war-message';
      warMsg.textContent = 'This means war!';
      warMsg.style.color = '#fff';
      warMsg.style.fontWeight = '700';
      warMsg.style.marginTop = '8px';
      warMsg.style.textAlign = 'center';
      if (h1 && h1.parentNode) h1.parentNode.insertBefore(warMsg, h1.nextSibling);
      else document.body.insertBefore(warMsg, document.body.firstChild);
    } else {
      warMsg.textContent = 'This means war!';
    }
  }

  function clearWarMessage() {
    var warMsg = document.getElementById('war-message');
    if (warMsg) warMsg.parentNode.removeChild(warMsg);
  }

  // main draw handler
  $draw.on("click", function () {

    clearWarMessage();

    if (player1.length === 0 || player2.length === 0) {
      if ($winner.length) $winner.text(player1.length === 0 ? "Player 2 Wins!" : "Player 1 Wins!");
      return;
    }

    playedCards = [];
    var p1Card = player1.shift();
    var p2Card = player2.shift();
    playedCards.push(p1Card, p2Card);

    // render drawn cards
    if (p1Card) { renderCardNumber($player1Card, p1Card[0]); renderSuit($player1Suit, p1Card[1]); }
    if (p2Card) { renderCardNumber($player2Card, p2Card[0]); renderSuit($player2Suit, p2Card[1]); }

    // numeric ranks for comparison
    var p1Value = (Array.isArray(p1Card) && p1Card.length) ? Number(p1Card[0]) : NaN;
    var p2Value = (Array.isArray(p2Card) && p2Card.length) ? Number(p2Card[0]) : NaN;

    // only trigger war when both are valid integers 1..13 and exactly equal
    var valid1 = Number.isInteger(p1Value) && p1Value >= 1 && p1Value <= 13;
    var valid2 = Number.isInteger(p2Value) && p2Value >= 1 && p2Value <= 13;

    if (valid1 && valid2 && p1Value === p2Value) {
      // WAR
      showWarMessage();

      // put up to 3 face-down cards from each player into playedCards
      for (var i = 0; i < 3; i++) {
        if (player1.length > 0) playedCards.push(player1.shift());
        if (player2.length > 0) playedCards.push(player2.shift());
      }

      // show backs and hide suits
      $player1Card.html(cardBackHtml);
      $player2Card.html(cardBackHtml);
      $player1Suit.hide();
      $player2Suit.hide();

      // war deciding cards
      var warP1 = player1.length > 0 ? player1.shift() : null;
      var warP2 = player2.length > 0 ? player2.shift() : null;
      if (warP1) playedCards.push(warP1);
      if (warP2) playedCards.push(warP2);

      // if someone cannot draw a war card, other player wins played cards
      if (!warP1 || !warP2) {
        if (!warP1 && warP2) {
          player2 = player2.concat(playedCards);
          if ($winner.length) $winner.text("Player 2 wins the war (opponent out of cards)!");
        } else if (!warP2 && warP1) {
          player1 = player1.concat(playedCards);
          if ($winner.length) $winner.text("Player 1 wins the war (opponent out of cards)!");
        } else {
          // both out: split back (simple fallback)
          for (var k = 0; k < playedCards.length; k++) {
            if (k % 2 === 0) player1.push(playedCards[k]); else player2.push(playedCards[k]);
          }
          if ($winner.length) $winner.text("Both players ran out during war.");
        }
        updateCounts();
        return;
      }

      // show war deciding cards and compare
      renderCardNumber($player1Card, warP1[0]); renderSuit($player1Suit, warP1[1]);
      renderCardNumber($player2Card, warP2[0]); renderSuit($player2Suit, warP2[1]);

      var w1 = Number(warP1[0]), w2 = Number(warP2[0]);
      if (w1 > w2) {
        player1 = player1.concat(playedCards);
        if ($winner.length) $winner.text("Player 1 wins the war!");
      } else if (w2 > w1) {
        player2 = player2.concat(playedCards);
        if ($winner.length) $winner.text("Player 2 wins the war!");
      } else {
        // tie again: simple fallback — return cards alternately
        for (var m = 0; m < playedCards.length; m++) {
          if (m % 2 === 0) player1.push(playedCards[m]); else player2.push(playedCards[m]);
        }
        if ($winner.length) $winner.text("War tied again — cards returned.");
      }

      updateCounts();
      return;
    }

    // normal round resolution (numeric compare)
    if (valid1 && valid2) {
      if (p1Value > p2Value) {
        player1.push(p1Card, p2Card);
        if ($winner.length) $winner.text("Player 1 wins this round!");
      } else if (p2Value > p1Value) {
        player2.push(p1Card, p2Card);
        if ($winner.length) $winner.text("Player 2 wins this round!");
      }
    }

    updateCounts();
  });
})();

if (firstPlayer.length == 0 || secondPlayer.length == 0) { endGame(); }