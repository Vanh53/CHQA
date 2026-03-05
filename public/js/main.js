// Main JavaScript for Fashion Store

document.addEventListener('DOMContentLoaded', function() {
    // Cart functionality
    initializeCart();
    
    // Product filters
    // initializeFilters();
    
    // Alert auto-close
    initializeAlerts();
});

// Initialize cart functionality
function initializeCart() {
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    const cartCount = document.querySelector('.cart-count');
    
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productID = this.getAttribute('data-product-id');
            
            fetch('/cart/add', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    productID,
                    quantity: 1
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Update cart count
                    if (cartCount) {
                        cartCount.textContent = data.cartCount;
                    }
                    
                    // Show notification
                    showNotification('Sản phẩm đã được thêm vào giỏ hàng!', 'success');
                } else {
                    showNotification(data.message || 'Có lỗi xảy ra khi thêm vào giỏ hàng', 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('Có lỗi xảy ra khi thêm vào giỏ hàng', 'error');
            });
        });
    });
}

// Initialize product filters
// function initializeFilters() {
//     const filterForm = document.getElementById('filterForm');
    
//     if (filterForm) {
//         const categoryFilters = document.querySelectorAll('.category-filter');
//         const colorFilters = document.querySelectorAll('.color-filter');
//         const minPriceInput = document.getElementById('minPrice');
//         const maxPriceInput = document.getElementById('maxPrice');
//         const applyFilterBtn = document.getElementById('applyFilter');
        
//         if (applyFilterBtn) {
//             applyFilterBtn.addEventListener('click', applyFilters);
//         }
        
//         function applyFilters() {
//             const categoryValues = Array.from(categoryFilters)
//                 .filter(checkbox => checkbox.checked)
//                 .map(checkbox => checkbox.value);
                
//             const colorValues = Array.from(colorFilters)
//                 .filter(checkbox => checkbox.checked)
//                 .map(checkbox => checkbox.value);
                
//             const minPrice = minPriceInput ? minPriceInput.value : '';
//             const maxPrice = maxPriceInput ? maxPriceInput.value : '';
            
//             // Build query string
//             let queryParams = [];
            
//             if (categoryValues.length > 0) {
//                 queryParams.push(`categories=${categoryValues.join(',')}`);
//             }
            
//             if (colorValues.length > 0) {
//                 queryParams.push(`colors=${colorValues.join(',')}`);
//             }
            
//             if (minPrice) {
//                 queryParams.push(`minPrice=${minPrice}`);
//             }
            
//             if (maxPrice) {
//                 queryParams.push(`maxPrice=${maxPrice}`);
//             }
            
//             // Redirect with filters
//             window.location.href = `/products?${queryParams.join('&')}`;
//         }
//     }
// }

// Initialize alerts auto-close
function initializeAlerts() {
    const alerts = document.querySelectorAll('.alert:not(.alert-permanent)');
    
    alerts.forEach(alert => {
        setTimeout(() => {
            alert.classList.add('fade');
            setTimeout(() => {
                alert.remove();
            }, 500);
        }, 5000);
    });
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.classList.add('notification', `notification-${type}`);
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button type="button" class="notification-close">&times;</button>
    `;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Add active class after a small delay (for animation)
    setTimeout(() => {
        notification.classList.add('active');
    }, 10);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.classList.remove('active');
        setTimeout(() => {
            notification.remove();
        }, 300);
    });
    
    // Auto close after 5 seconds
    setTimeout(() => {
        notification.classList.remove('active');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}

// Add notification styles
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-width: 280px;
        max-width: 350px;
        padding: 15px;
        border-radius: 5px;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
        transform: translateX(400px);
        opacity: 0;
        transition: transform 0.3s, opacity 0.3s;
    }
    
    .notification.active {
        transform: translateX(0);
        opacity: 1;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
    }
    
    .notification-content i {
        margin-right: 10px;
        font-size: 20px;
    }
    
    .notification-close {
        background: none;
        border: none;
        font-size: 20px;
        cursor: pointer;
        opacity: 0.7;
    }
    
    .notification-close:hover {
        opacity: 1;
    }
    
    .notification-success {
        background-color: #d4edda;
        color: #155724;
    }
    
    .notification-error {
        background-color: #f8d7da;
        color: #721c24;
    }
    
    .notification-info {
        background-color: #d1ecf1;
        color: #0c5460;
    }
`;
document.head.appendChild(style);