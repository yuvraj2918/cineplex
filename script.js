document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.seating-container')) {
        const seatsContainer = document.querySelector('.seats');
        const selectedSeatsSpan = document.getElementById('selected-seats');
        const totalPriceSpan = document.getElementById('total-price');
        
        let selectedSeatsList = [];
        let total = 0;

        seatsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('seat') && !e.target.classList.contains('booked')) {
                const seat = e.target;
                seat.classList.toggle('selected');
                const seatNumber = seat.innerText;
                const price = parseInt(seat.getAttribute('data-price'));

                if (selectedSeatsList.includes(seatNumber)) {
                    selectedSeatsList = selectedSeatsList.filter(s => s !== seatNumber);
                    total -= price;
                } else {
                    selectedSeatsList.push(seatNumber);
                    total += price;
                }

                selectedSeatsSpan.innerText = selectedSeatsList.length > 0 ? selectedSeatsList.join(', ') : 'None';
                totalPriceSpan.innerText = total;
            }
        });
        
        window.bookTickets = function() {
            if (selectedSeatsList.length === 0) {
                alert('Please select at least one seat.');
                return;
            }
            const movie = localStorage.getItem('selectedMovie');
            const showtime = localStorage.getItem('selectedShowtime');
            window.location.href = `payment.html?seats=${selectedSeatsList.join(',')}&total=${total}&movie=${encodeURIComponent(movie)}&showtime=${encodeURIComponent(showtime)}`;
        }
    }
});