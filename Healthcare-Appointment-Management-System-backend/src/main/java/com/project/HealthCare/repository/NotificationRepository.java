package com.project.HealthCare.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.project.HealthCare.model.Notification;
import com.project.HealthCare.model.User;

public interface NotificationRepository extends JpaRepository<Notification,Integer> {

	List<Notification> findByUser(User user);
	
	List<Notification> findByUser_UserIdOrderByCreatedAtDesc(Integer userId);
}
