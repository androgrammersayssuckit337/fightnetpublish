"""
FightNet API Tests - Comprehensive backend testing
Tests: Auth, Users, Posts, Comments, Messaging, Fighters page endpoints
"""
import pytest
import requests
import os
from datetime import datetime
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://fightnet-preview.preview.emergentagent.com').rstrip('/')


class TestHealthChecks:
    """Health check endpoints"""
    
    def test_api_root(self):
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data

    def test_health_endpoint(self):
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"


class TestAuthentication:
    """Authentication flow tests"""
    
    @pytest.fixture(scope="class")
    def test_user(self):
        """Create test user for auth tests"""
        timestamp = datetime.now().strftime('%H%M%S%f')
        return {
            "username": f"TEST_auth_{timestamp}",
            "email": f"TEST_auth_{timestamp}@test.com",
            "password": "TestPass123!",
            "first_name": f"Auth Tester {timestamp}",
            "fighter_type": "MMA",
            "gym": "Test Gym"
        }
    
    def test_register_new_user(self, test_user):
        """Test user registration"""
        response = requests.post(f"{BASE_URL}/api/auth/register", json=test_user)
        assert response.status_code == 200
        data = response.json()
        
        # Data assertions
        assert "token" in data
        assert "user" in data
        assert data["user"]["username"] == test_user["username"]
        assert data["user"]["email"] == test_user["email"]
        assert isinstance(data["token"], str)
        assert len(data["token"]) > 0
    
    def test_register_duplicate_email(self, test_user):
        """Test duplicate email rejection"""
        # First registration should work or already done
        requests.post(f"{BASE_URL}/api/auth/register", json=test_user)
        
        # Second should fail
        duplicate_user = test_user.copy()
        duplicate_user["username"] = f"different_{test_user['username']}"
        response = requests.post(f"{BASE_URL}/api/auth/register", json=duplicate_user)
        assert response.status_code == 400
    
    def test_login_valid_credentials(self, test_user):
        """Test login with valid credentials"""
        # Ensure user exists
        requests.post(f"{BASE_URL}/api/auth/register", json=test_user)
        
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": test_user["email"],
            "password": test_user["password"]
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert "user" in data
    
    def test_login_invalid_credentials(self):
        """Test login with invalid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "nonexistent@test.com",
            "password": "wrongpass"
        })
        assert response.status_code == 401
    
    def test_auth_me_with_valid_token(self, test_user):
        """Test /auth/me returns user data"""
        # Register and get token
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            **test_user,
            "username": f"TEST_authme_{datetime.now().strftime('%H%M%S%f')}",
            "email": f"TEST_authme_{datetime.now().strftime('%H%M%S%f')}@test.com"
        })
        if reg_response.status_code != 200:
            pytest.skip("Could not create test user")
        
        token = reg_response.json()["token"]
        
        response = requests.get(
            f"{BASE_URL}/api/auth/me",
            headers={"Authorization": f"Bearer {token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "id" in data
        assert "username" in data


class TestFightersEndpoint:
    """Tests for GET /api/users - New Fighters page endpoint"""
    
    @pytest.fixture(scope="class")
    def auth_token(self):
        """Get auth token for tests"""
        timestamp = datetime.now().strftime('%H%M%S%f')
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "username": f"TEST_fighters_{timestamp}",
            "email": f"TEST_fighters_{timestamp}@test.com",
            "password": "TestPass123!",
            "first_name": f"Fighter Tester {timestamp}",
            "fighter_type": "Boxing",
            "gym": "Champion Gym"
        })
        if reg_response.status_code == 200:
            return reg_response.json()["token"]
        
        # Try login if user exists
        login_response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": f"TEST_fighters_{timestamp}@test.com",
            "password": "TestPass123!"
        })
        if login_response.status_code == 200:
            return login_response.json()["token"]
        
        pytest.skip("Could not get auth token")
    
    def test_get_all_fighters(self, auth_token):
        """Test GET /api/users returns list of fighters"""
        response = requests.get(
            f"{BASE_URL}/api/users",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        
        # Verify data structure if there are fighters
        if len(data) > 0:
            fighter = data[0]
            assert "id" in fighter
            assert "username" in fighter
            assert "fighter_type" in fighter
    
    def test_filter_by_fighter_type(self, auth_token):
        """Test filtering fighters by type"""
        response = requests.get(
            f"{BASE_URL}/api/users?fighter_type=MMA",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        
        # All returned fighters should be MMA type
        for fighter in data:
            assert fighter["fighter_type"] == "MMA"
    
    def test_get_single_user(self, auth_token):
        """Test GET /api/users/{user_id}"""
        # Get any user first
        users_response = requests.get(
            f"{BASE_URL}/api/users",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        users = users_response.json()
        if len(users) == 0:
            pytest.skip("No users to test")
        
        user_id = users[0]["id"]
        response = requests.get(
            f"{BASE_URL}/api/users/{user_id}",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == user_id
        assert "follower_count" in data
        assert "following_count" in data
        assert "post_count" in data
    
    def test_search_users(self, auth_token):
        """Test user search endpoint"""
        response = requests.get(
            f"{BASE_URL}/api/users/search/test",
            headers={"Authorization": f"Bearer {auth_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)


class TestMessaging:
    """Messaging feature tests"""
    
    @pytest.fixture(scope="class")
    def two_users(self):
        """Create two users for messaging tests"""
        timestamp = datetime.now().strftime('%H%M%S%f')
        
        # User 1
        user1_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "username": f"TEST_msg_sender_{timestamp}",
            "email": f"TEST_msg_sender_{timestamp}@test.com",
            "password": "TestPass123!",
            "first_name": f"Sender {timestamp}",
            "fighter_type": "MMA"
        })
        
        # User 2
        user2_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "username": f"TEST_msg_receiver_{timestamp}",
            "email": f"TEST_msg_receiver_{timestamp}@test.com",
            "password": "TestPass123!",
            "first_name": f"Receiver {timestamp}",
            "fighter_type": "Boxing"
        })
        
        if user1_response.status_code == 200 and user2_response.status_code == 200:
            return {
                "sender": {
                    "token": user1_response.json()["token"],
                    "id": user1_response.json()["user"]["id"]
                },
                "receiver": {
                    "token": user2_response.json()["token"],
                    "id": user2_response.json()["user"]["id"]
                }
            }
        pytest.skip("Could not create test users for messaging")
    
    def test_send_message(self, two_users):
        """Test sending a message"""
        response = requests.post(
            f"{BASE_URL}/api/messages",
            headers={"Authorization": f"Bearer {two_users['sender']['token']}"},
            json={
                "receiver_id": two_users["receiver"]["id"],
                "content": "TEST_Hey, want to spar?"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert data["sender_id"] == two_users["sender"]["id"]
        assert data["receiver_id"] == two_users["receiver"]["id"]
        assert "TEST_Hey, want to spar?" in data["content"]
    
    def test_get_messages(self, two_users):
        """Test retrieving messages between users"""
        # Send a message first
        requests.post(
            f"{BASE_URL}/api/messages",
            headers={"Authorization": f"Bearer {two_users['sender']['token']}"},
            json={
                "receiver_id": two_users["receiver"]["id"],
                "content": "TEST_Another message"
            }
        )
        
        # Get messages
        response = requests.get(
            f"{BASE_URL}/api/messages/{two_users['receiver']['id']}",
            headers={"Authorization": f"Bearer {two_users['sender']['token']}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    def test_get_conversations(self, two_users):
        """Test getting conversation list"""
        # Send a message to ensure there's a conversation
        requests.post(
            f"{BASE_URL}/api/messages",
            headers={"Authorization": f"Bearer {two_users['sender']['token']}"},
            json={
                "receiver_id": two_users["receiver"]["id"],
                "content": "TEST_Conversation message"
            }
        )
        
        response = requests.get(
            f"{BASE_URL}/api/messages/conversations",
            headers={"Authorization": f"Bearer {two_users['sender']['token']}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)


class TestPosts:
    """Post CRUD and interaction tests"""
    
    @pytest.fixture(scope="class")
    def auth_token_and_user(self):
        """Get auth token for post tests"""
        timestamp = datetime.now().strftime('%H%M%S%f')
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "username": f"TEST_posts_{timestamp}",
            "email": f"TEST_posts_{timestamp}@test.com",
            "password": "TestPass123!",
            "first_name": f"Post Tester {timestamp}",
            "fighter_type": "Muay Thai"
        })
        if reg_response.status_code == 200:
            return {
                "token": reg_response.json()["token"],
                "user_id": reg_response.json()["user"]["id"]
            }
        pytest.skip("Could not create test user")
    
    def test_create_post(self, auth_token_and_user):
        """Test creating a new post"""
        response = requests.post(
            f"{BASE_URL}/api/posts",
            headers={"Authorization": f"Bearer {auth_token_and_user['token']}"},
            data={"caption": "TEST_Training hard today! 💪"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "id" in data
        assert data["user_id"] == auth_token_and_user["user_id"]
    
    def test_get_all_posts(self, auth_token_and_user):
        """Test getting all posts"""
        response = requests.get(
            f"{BASE_URL}/api/posts",
            headers={"Authorization": f"Bearer {auth_token_and_user['token']}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
    
    def test_glove_interaction(self, auth_token_and_user):
        """Test glove (like) interaction"""
        # Create a post first
        create_response = requests.post(
            f"{BASE_URL}/api/posts",
            headers={"Authorization": f"Bearer {auth_token_and_user['token']}"},
            data={"caption": "TEST_Glove test post"}
        )
        post_id = create_response.json()["id"]
        
        # Toggle glove
        response = requests.post(
            f"{BASE_URL}/api/posts/{post_id}/glove",
            headers={"Authorization": f"Bearer {auth_token_and_user['token']}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["action"] in ["added", "removed"]
    
    def test_ko_interaction(self, auth_token_and_user):
        """Test KO interaction"""
        # Create a post first
        create_response = requests.post(
            f"{BASE_URL}/api/posts",
            headers={"Authorization": f"Bearer {auth_token_and_user['token']}"},
            data={"caption": "TEST_KO test post"}
        )
        post_id = create_response.json()["id"]
        
        # Toggle KO
        response = requests.post(
            f"{BASE_URL}/api/posts/{post_id}/ko",
            headers={"Authorization": f"Bearer {auth_token_and_user['token']}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["action"] in ["added", "removed"]


class TestFollowSystem:
    """Follow/unfollow tests"""
    
    @pytest.fixture(scope="class")
    def two_follow_users(self):
        """Create two users for follow tests"""
        timestamp = datetime.now().strftime('%H%M%S%f')
        
        user1_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "username": f"TEST_follower_{timestamp}",
            "email": f"TEST_follower_{timestamp}@test.com",
            "password": "TestPass123!",
            "first_name": f"Follower {timestamp}",
            "fighter_type": "Wrestling"
        })
        
        user2_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "username": f"TEST_followed_{timestamp}",
            "email": f"TEST_followed_{timestamp}@test.com",
            "password": "TestPass123!",
            "first_name": f"Followed {timestamp}",
            "fighter_type": "BJJ"
        })
        
        if user1_response.status_code == 200 and user2_response.status_code == 200:
            return {
                "follower": {
                    "token": user1_response.json()["token"],
                    "id": user1_response.json()["user"]["id"]
                },
                "followed": {
                    "token": user2_response.json()["token"],
                    "id": user2_response.json()["user"]["id"]
                }
            }
        pytest.skip("Could not create test users")
    
    def test_follow_user(self, two_follow_users):
        """Test following a user"""
        response = requests.post(
            f"{BASE_URL}/api/users/{two_follow_users['followed']['id']}/follow",
            headers={"Authorization": f"Bearer {two_follow_users['follower']['token']}"}
        )
        assert response.status_code == 200
        
        # Verify follow was persisted
        profile_response = requests.get(
            f"{BASE_URL}/api/users/{two_follow_users['followed']['id']}",
            headers={"Authorization": f"Bearer {two_follow_users['follower']['token']}"}
        )
        assert profile_response.json()["is_following"] == True
    
    def test_unfollow_user(self, two_follow_users):
        """Test unfollowing a user"""
        # Follow first
        requests.post(
            f"{BASE_URL}/api/users/{two_follow_users['followed']['id']}/follow",
            headers={"Authorization": f"Bearer {two_follow_users['follower']['token']}"}
        )
        
        # Then unfollow
        response = requests.post(
            f"{BASE_URL}/api/users/{two_follow_users['followed']['id']}/unfollow",
            headers={"Authorization": f"Bearer {two_follow_users['follower']['token']}"}
        )
        assert response.status_code == 200


class TestProfileUpdate:
    """Profile update tests"""
    
    @pytest.fixture(scope="class")
    def profile_user(self):
        """Create user for profile tests"""
        timestamp = datetime.now().strftime('%H%M%S%f')
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "username": f"TEST_profile_{timestamp}",
            "email": f"TEST_profile_{timestamp}@test.com",
            "password": "TestPass123!",
            "first_name": f"Profile Tester {timestamp}",
            "fighter_type": "Kickboxing"
        })
        if reg_response.status_code == 200:
            return {
                "token": reg_response.json()["token"],
                "id": reg_response.json()["user"]["id"]
            }
        pytest.skip("Could not create test user")
    
    def test_update_profile_stats(self, profile_user):
        """Test updating fight record"""
        response = requests.put(
            f"{BASE_URL}/api/users/profile",
            headers={"Authorization": f"Bearer {profile_user['token']}"},
            json={
                "wins": 10,
                "losses": 2,
                "kos": 5,
                "bio": "TEST_Champion fighter bio"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert data["wins"] == 10
        assert data["losses"] == 2
        assert data["kos"] == 5


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
